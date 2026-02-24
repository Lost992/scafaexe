import pyodbc  # type: ignore
import logging
import os
from datetime import datetime
import sqlite3  # Import sqlite3 for database access

# Note: connection module import removed - not needed for API
# This module is only used when inserting SCADA data via API endpoint

def setup_logging():
    """
    Setup logging to log both to file and console.
    """
    log_dir = '../logs'
    log_filename = datetime.now().strftime(f'{log_dir}/ci_api_data_%Y_%m_%d.log')

    # Ensure log directory exists
    if not os.path.exists(log_dir):
        os.makedirs(log_dir)

    # Configure the logging
    logging.basicConfig(
        level=logging.DEBUG,
        format='%(asctime)s %(levelname)s: %(message)s',
        handlers=[
            logging.FileHandler(log_filename),  # Log to file
            logging.StreamHandler()  # Log to console
        ]
    )

def get_sql_connection_string():
    """
    Retrieve the MS SQL connection string from the 'connections' table in the 'scada_linker_v1.db' SQLite database.
    Returns:
        A connection string if successful, None otherwise.
    """
    # Use the same path resolution as other modules
    current_dir = os.path.dirname(os.path.abspath(__file__))
    db_file = os.path.join(current_dir, 'config', 'scada_linker_v1.db')
    
    try:
        # Connect to the SQLite database
        sqlite_conn = sqlite3.connect(db_file)
        cursor = sqlite_conn.cursor()

        # Fetch the latest connection string from the 'connections' table
        cursor.execute("SELECT server_address, port, database_name, username, password, sql_version FROM connections WHERE id = 1")
        connection = cursor.fetchone()

        # Close SQLite connection
        sqlite_conn.close()

        if connection:
            server_address, port, database_name, username, password, sql_version = connection

            # Determine the correct ODBC driver based on the SQL Server version
            if sql_version == "SQL Server 2016":
                driver = "ODBC Driver 13 for SQL Server"
            elif sql_version in ["SQL Server 2017", "SQL Server 2019"]:
                driver = "ODBC Driver 17 for SQL Server"
            elif sql_version == "SQL Server 2022":
                driver = "ODBC Driver 18 for SQL Server"
            else:
                raise ValueError(f"Unsupported SQL Server version: {sql_version}")
            
            # Construct the connection string
            connection_string = f"DRIVER={{{driver}}};SERVER={server_address},{port};DATABASE={database_name};UID={username};PWD={password};TrustServerCertificate=yes"
            # Only log when actually connecting (not during import)
            return connection_string
        else:
            # Don't log/print during import - only when function is actually called
            return None
    except sqlite3.Error as db_err:
        # Don't log/print during import - only when function is actually called
        return None
    except Exception as e:
        # Don't log/print during import - only when function is actually called
        return None

def get_connection():
    """Get SQL Server connection - only called when needed, not during import"""
    connection_string = get_sql_connection_string()
    if not connection_string:
        logging.error("Cannot proceed without a valid MS SQL connection string.")
        return 'ERROR'
    try:
        conn = pyodbc.connect(connection_string)
        logging.info(f"Connected to SQL Server successfully")
        return conn
    except pyodbc.Error as e:
        logging.error(f"Error connecting to SQL Server: {e}")
        return 'ERROR'
    
def insert_scada_data(tag_values, ci_datetime=None):
    """
    Inserts a new record into the ScadaData table in MS SQL.
    
    Args:
        tag_values (dict): A dictionary of TagItems (from TagItem1 to TagItem166) and their values, 
                           where each value is a dictionary containing 'ITEM_VALUE' and 'NAME'.
        ci_datetime (datetime): The datetime value for CiDatetime (default: current datetime).
    """
    # Initialize logging only when function is called
    if not logging.getLogger().handlers:
        setup_logging()
    
    if ci_datetime is None:
        ci_datetime = datetime.now()

    connection_string = get_sql_connection_string()
    if not connection_string:
        logging.error("Cannot proceed without a valid MS SQL connection string.")
        return

    try:
        # Connect to MS SQL using the retrieved connection string
        logging.info(f"Connecting to SQL Server...")
        conn = pyodbc.connect(connection_string)
        cursor = conn.cursor()

        # Dynamically generate the SQL INSERT statement for ScadaData table
        columns = ', '.join([f'TagItem{i}' for i in range(1, 167)])
        placeholders = ', '.join(['?' for _ in range(1, 167)])

        insert_query = f"INSERT INTO ScadaData (CiDatetime, {columns}) VALUES (?, {placeholders})"

        # Convert tag values to proper numeric types, round to 2 decimal places, and handle invalid values
        tag_values_list = []
        for i in range(1, 167):
            tag_data = tag_values.get(f"TagItem{i}", None)
            if tag_data and isinstance(tag_data, dict):
                # Extract the 'ITEM_VALUE' from the dictionary
                value = tag_data.get('ITEM_VALUE', None)
                tag_name = tag_data.get('NAME', 'Unknown')

                # Log and print information for each tag fetched from DSS
                logging.info(f"Fetched DSS data for {tag_name}: {value}")
                print(f"Fetched DSS data for {tag_name}: {value}")
            else:
                value = None

            try:
                # If value is None, set it to 0.00, otherwise round to 2 decimal places
                if value is None:
                    rounded_value = 0.00
                else:
                    rounded_value = round(float(value), 2)
                tag_values_list.append(rounded_value)
            except ValueError:
                # If the value cannot be converted to a float, log a warning and set it to 0.00
                logging.warning(f"Invalid numeric value for TagItem{i}: {value}, setting to 0.00")
                print(f"Invalid numeric value for TagItem{i}: {value}, setting to 0.00")
                tag_values_list.append(0.00)

        logging.info(f"INSERT QUERY: {insert_query}")
        print(f"INSERT QUERY: {insert_query}")

        # Execute the insert query with the tag values and datetime
        cursor.execute(insert_query, [ci_datetime] + tag_values_list)

        # Commit the transaction
        conn.commit()

        # Close the connection
        conn.close()

        logging.info("Tag values successfully inserted into ScadaData table.")
        print("Tag values successfully inserted into ScadaData table.")
    except pyodbc.Error as sql_err:
        logging.error(f"SQL error when inserting tag values: {sql_err}")
        print(f"SQL error when inserting tag values: {sql_err}")
    except Exception as e:
        logging.error(f"Error inserting tag values to MS SQL: {e}")
        print(f"Error inserting tag values to MS SQL: {e}") 
              
def create_table(): 
    conn = get_connection()
    if(conn == 'ERROR'):
        exit(1)
    else:
        cursor = conn.cursor()

        create_table_query = '''
        IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ScadaData')
        BEGIN
            CREATE TABLE ScadaData (
                Id INT IDENTITY(1,1) PRIMARY KEY,
                CiDatetime DATETIME NOT NULL,
                TagItem1 decimal(18, 2) NULL,
                TagItem2 decimal(18, 2) NULL,
                TagItem3 decimal(18, 2) NULL,
                TagItem4 decimal(18, 2) NULL,
                TagItem5 decimal(18, 2) NULL,
                TagItem6 decimal(18, 2) NULL,
                TagItem7 decimal(18, 2) NULL,
                TagItem8 decimal(18, 2) NULL,
                TagItem9 decimal(18, 2) NULL,
                TagItem10 decimal(18, 2) NULL,
                TagItem11 decimal(18, 2) NULL,
                TagItem12 decimal(18, 2) NULL,
                TagItem13 decimal(18, 2) NULL,
                TagItem14 decimal(18, 2) NULL,
                TagItem15 decimal(18, 2) NULL,
                TagItem16 decimal(18, 2) NULL,
                TagItem17 decimal(18, 2) NULL,
                TagItem18 decimal(18, 2) NULL,
                TagItem19 decimal(18, 2) NULL,
                TagItem20 decimal(18, 2) NULL,
                TagItem21 decimal(18, 2) NULL,
                TagItem22 decimal(18, 2) NULL,
                TagItem23 decimal(18, 2) NULL,
                TagItem24 decimal(18, 2) NULL,
                TagItem25 decimal(18, 2) NULL,
                TagItem26 decimal(18, 2) NULL,
                TagItem27 decimal(18, 2) NULL,
                TagItem28 decimal(18, 2) NULL,
                TagItem29 decimal(18, 2) NULL,
                TagItem30 decimal(18, 2) NULL,
                TagItem31 decimal(18, 2) NULL,
                TagItem32 decimal(18, 2) NULL,
                TagItem33 decimal(18, 2) NULL,
                TagItem34 decimal(18, 2) NULL,
                TagItem35 decimal(18, 2) NULL,
                TagItem36 decimal(18, 2) NULL,
                TagItem37 decimal(18, 2) NULL,
                TagItem38 decimal(18, 2) NULL,
                TagItem39 decimal(18, 2) NULL,
                TagItem40 decimal(18, 2) NULL,
                TagItem41 decimal(18, 2) NULL,
                TagItem42 decimal(18, 2) NULL,
                TagItem43 decimal(18, 2) NULL,
                TagItem44 decimal(18, 2) NULL,
                TagItem45 decimal(18, 2) NULL,
                TagItem46 decimal(18, 2) NULL,
                TagItem47 decimal(18, 2) NULL,
                TagItem48 decimal(18, 2) NULL,
                TagItem49 decimal(18, 2) NULL,
                TagItem50 decimal(18, 2) NULL,
                TagItem51 decimal(18, 2) NULL,
                TagItem52 decimal(18, 2) NULL,
                TagItem53 decimal(18, 2) NULL,
                TagItem54 decimal(18, 2) NULL,
                TagItem55 decimal(18, 2) NULL,
                TagItem56 decimal(18, 2) NULL,
                TagItem57 decimal(18, 2) NULL,
                TagItem58 decimal(18, 2) NULL,
                TagItem59 decimal(18, 2) NULL,
                TagItem60 decimal(18, 2) NULL,
                TagItem61 decimal(18, 2) NULL,
                TagItem62 decimal(18, 2) NULL,
                TagItem63 decimal(18, 2) NULL,
                TagItem64 decimal(18, 2) NULL,
                TagItem65 decimal(18, 2) NULL,
                TagItem66 decimal(18, 2) NULL,
                TagItem67 decimal(18, 2) NULL,
                TagItem68 decimal(18, 2) NULL,
                TagItem69 decimal(18, 2) NULL,
                TagItem70 decimal(18, 2) NULL,
                TagItem71 decimal(18, 2) NULL,
                TagItem72 decimal(18, 2) NULL,
                TagItem73 decimal(18, 2) NULL,
                TagItem74 decimal(18, 2) NULL,
                TagItem75 decimal(18, 2) NULL,
                TagItem76 decimal(18, 2) NULL,
                TagItem77 decimal(18, 2) NULL,
                TagItem78 decimal(18, 2) NULL,
                TagItem79 decimal(18, 2) NULL,
                TagItem80 decimal(18, 2) NULL,
                TagItem81 decimal(18, 2) NULL,
                TagItem82 decimal(18, 2) NULL,
                TagItem83 decimal(18, 2) NULL,
                TagItem84 decimal(18, 2) NULL,
                TagItem85 decimal(18, 2) NULL,
                TagItem86 decimal(18, 2) NULL,
                TagItem87 decimal(18, 2) NULL,
                TagItem88 decimal(18, 2) NULL,
                TagItem89 decimal(18, 2) NULL,
                TagItem90 decimal(18, 2) NULL,
                TagItem91 decimal(18, 2) NULL,
                TagItem92 decimal(18, 2) NULL,
                TagItem93 decimal(18, 2) NULL,
                TagItem94 decimal(18, 2) NULL,
                TagItem95 decimal(18, 2) NULL,
                TagItem96 decimal(18, 2) NULL,
                TagItem97 decimal(18, 2) NULL,
                TagItem98 decimal(18, 2) NULL,
                TagItem99 decimal(18, 2) NULL,
                TagItem100 decimal(18, 2) NULL,
                TagItem101 decimal(18, 2) NULL,
                TagItem102 decimal(18, 2) NULL,
                TagItem103 decimal(18, 2) NULL,
                TagItem104 decimal(18, 2) NULL,
                TagItem105 decimal(18, 2) NULL,
                TagItem106 decimal(18, 2) NULL,
                TagItem107 decimal(18, 2) NULL,
                TagItem108 decimal(18, 2) NULL,
                TagItem109 decimal(18, 2) NULL,
                TagItem110 decimal(18, 2) NULL,
                TagItem111 decimal(18, 2) NULL,
                TagItem112 decimal(18, 2) NULL,
                TagItem113 decimal(18, 2) NULL,
                TagItem114 decimal(18, 2) NULL,
                TagItem115 decimal(18, 2) NULL,
                TagItem116 decimal(18, 2) NULL,
                TagItem117 decimal(18, 2) NULL,
                TagItem118 decimal(18, 2) NULL,
                TagItem119 decimal(18, 2) NULL,
                TagItem120 decimal(18, 2) NULL,
                TagItem121 decimal(18, 2) NULL,
                TagItem122 decimal(18, 2) NULL,
                TagItem123 decimal(18, 2) NULL,
                TagItem124 decimal(18, 2) NULL,
                TagItem125 decimal(18, 2) NULL,
                TagItem126 decimal(18, 2) NULL,
                TagItem127 decimal(18, 2) NULL,
                TagItem128 decimal(18, 2) NULL,
                TagItem129 decimal(18, 2) NULL,
                TagItem130 decimal(18, 2) NULL,
                TagItem131 decimal(18, 2) NULL,
                TagItem132 decimal(18, 2) NULL,
                TagItem133 decimal(18, 2) NULL,
                TagItem134 decimal(18, 2) NULL,
                TagItem135 decimal(18, 2) NULL,
                TagItem136 decimal(18, 2) NULL,
                TagItem137 decimal(18, 2) NULL,
                TagItem138 decimal(18, 2) NULL,
                TagItem139 decimal(18, 2) NULL,
                TagItem140 decimal(18, 2) NULL,
                TagItem141 decimal(18, 2) NULL,
                TagItem142 decimal(18, 2) NULL,
                TagItem143 decimal(18, 2) NULL,
                TagItem144 decimal(18, 2) NULL,
                TagItem145 decimal(18, 2) NULL,
                TagItem146 decimal(18, 2) NULL,
                TagItem147 decimal(18, 2) NULL,
                TagItem148 decimal(18, 2) NULL,
                TagItem149 decimal(18, 2) NULL,
                TagItem150 decimal(18, 2) NULL,
                TagItem151 decimal(18, 2) NULL,
                TagItem152 decimal(18, 2) NULL,
                TagItem153 decimal(18, 2) NULL,
                TagItem154 decimal(18, 2) NULL,
                TagItem155 decimal(18, 2) NULL,
                TagItem156 decimal(18, 2) NULL,
                TagItem157 decimal(18, 2) NULL,
                TagItem158 decimal(18, 2) NULL,
                TagItem159 decimal(18, 2) NULL,
                TagItem160 decimal(18, 2) NULL,
                TagItem161 decimal(18, 2) NULL,
                TagItem162 decimal(18, 2) NULL,
                TagItem163 decimal(18, 2) NULL,
                TagItem164 decimal(18, 2) NULL,
                TagItem165 decimal(18, 2) NULL,
                TagItem166 decimal(18, 2) NULL
            )
        END
        '''
        
        # Execute the query
        cursor.execute(create_table_query)
        conn.commit()
        conn.close()

# Note: setup_logging() and create_table() are NOT called during import
# They will be called only when insert_scada_data() is invoked via API endpoint
# This prevents SQL Server connection attempts during application startup
