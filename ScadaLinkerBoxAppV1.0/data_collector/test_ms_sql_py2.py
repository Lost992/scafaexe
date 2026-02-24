from datetime import datetime
import logging
import sqlite3
import pyodbc  # Import pyodbc for SQL Server connections

def setup_logging():
    # Define the log filename with a date placeholder
    log_filename = datetime.now().strftime('logs/myapp_%Y-%m-%d.log')

    logging.basicConfig(format='%(asctime)s %(message)s', filename=log_filename, level=logging.INFO)
    logger = logging.getLogger()
    logger.setLevel(logging.DEBUG)

def get_sql_connection_string():
    """
    Retrieve the MS SQL connection string from the 'connections' table in the 'scada_linker_v1.db' SQLite database.
    Returns:
        A connection string if successful, None otherwise.
    """
    db_file = '../config/scada_linker_v1.db'
    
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
            if sql_version in ["SQL Server 2017", "SQL Server 2019"]:
                driver = "ODBC Driver 17 for SQL Server"
            elif sql_version == "SQL Server 2022":
                driver = "ODBC Driver 18 for SQL Server"
            else:
                raise ValueError("Unsupported SQL Server version: {}".format(str(sql_version)))
            
            # Construct the connection string
            logging.info('Connection String: DRIVER={{{}}};SERVER={},{};DATABASE={};UID={};PWD={};TrustServerCertificate=yes'.format(str(driver), str(server_address), str(port), str(database_name), str(username), str(password)))
            print('Connection String: DRIVER={{{}}};SERVER={},{};DATABASE={};UID={};PWD={};TrustServerCertificate=yes'.format(str(driver), str(server_address), str(port), str(database_name), str(username), str(password)))

            connection_string = "DRIVER={{{}}};SERVER={},{};DATABASE={};UID={};PWD={};TrustServerCertificate=yes".format(driver, server_address, port, database_name, username, password)

            return connection_string
        else:
            logging.error("No connection string found in the 'connections' table.")
            return None
    except sqlite3.Error as db_err:
        logging.error('Database error when fetching connection string: {}'.format(str(db_err)))
        print('Database error when fetching connection string: {}'.format(str(db_err)))
        return None
    except Exception as e:
        logging.error('Error fetching connection string: {}'.format(str(e)))
        print('Error fetching connection string: {}'.format(str(e)))
        return None

def test_sql_server_connection(connection_string):
    """
    Test the MS SQL Server connection using the provided connection string.
    """
    try:
        # Establish a connection to MS SQL using pyodbc
        conn = pyodbc.connect(connection_string)
        cursor = conn.cursor()

        # Test the connection by running a simple query
        cursor.execute("SELECT 1")
        result = cursor.fetchone()
        
        if result:
            print("Connection to MS SQL Server was successful!")
            logging.info("Connection to MS SQL Server was successful!")
        else:
            print("Connection to MS SQL Server failed!")
            logging.error("Connection to MS SQL Server failed!")
        
        # Close the connection
        conn.close()

    except pyodbc.Error as e:
        logging.error('SQL Connection Error: {}'.format(str(e)))
        print('SQL Connection Error: {}'.format(str(e)))
    except Exception as e:
        logging.error('Unexpected error: {}'.format(str(e)))
        print('Unexpected error: {}'.format(str(e)))

if __name__ == "__main__":
    
    print("START OPC CLIENT NOW !! !! >>>>>>>>>>>>>>>>>>>>>>>>>>")
    setup_logging()

    logging.info('START OPC CLIENT NOW !! !! >>>>>>>>>>>>>>>>>>>>>>>>>>')
    print('[{}] START OPC CLIENT NOW !! !! >>>>>>>>>>>>>>>>>>>>>>>>>> '.format(datetime.now()))

    # Get the connection string
    connection_string = get_sql_connection_string()

    if connection_string:
        # Test the MS SQL connection
        test_sql_server_connection(connection_string)