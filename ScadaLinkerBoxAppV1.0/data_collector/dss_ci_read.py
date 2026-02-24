import requests
from requests.exceptions import HTTPError, Timeout, RequestException
from datetime import datetime, timedelta
import time
import csv
import os
import logging
import pytz
import sqlite3
import sys

try:
    import dss
except ModuleNotFoundError:
    dss = None


def setup_logging():
    # Define the log filename with a date placeholder
    log_filename = datetime.now().strftime('../logs/ci_read_tag_data_%Y_%m_%d.log')

    logging.basicConfig(format='%(asctime)s %(message)s', filename=log_filename, level=logging.INFO)
    logger = logging.getLogger()
    logger.setLevel(logging.DEBUG)

def call_read_tags(conn, current_datetime):
    """
    Reads tag data from the 'tags' table in the 'scada_linker_v1.db' SQLite database, 
    and retrieves their values from the DSS system.
    
    Args:
        conn: DSS connection object.
        current_datetime: The current datetime (can be used if needed).
        
    Returns:
        A dictionary of tag names and their corresponding values, or None if an error occurs.
    """
    # Path to the SQLite database file
    db_file = '../config/scada_linker_v1.db'

    try:
        # Connect to the SQLite database
        sqlite_conn = sqlite3.connect(db_file)
        cursor = sqlite_conn.cursor()

        # Fetch all the tags from the 'tags' table
        cursor.execute("SELECT tag_name FROM tags WHERE is_active = 1 ORDER BY CAST(tag_no AS INTEGER) ASC")
        active_tags = cursor.fetchall()  # Returns a list of tuples

        # Close SQLite connection
        sqlite_conn.close()

        # Prepare a dictionary to hold the tag values from DSS
        tag_values = {}

        # Loop through the active tags and read their values from DSS
        for (tag_name,) in active_tags:
            # # Log or print each tag and its value
            # print('Tag: {}, Value: {}'.format(str(tag_name),str(tag_name)))
            # logging.info('Tag: {}, Value: {}'.format(str(tag_name),str(tag_name)))

            # Assuming 'tag_name' corresponds to the DSS tag identifier
            dss_data_set = dss.openDataset(conn, 'ITEM_VAL', ['NAME', 'ITEM_VALUE'], 'ru')
            tag_value = dss.readEqual(conn, dss_data_set, str(tag_name))

            # Extract the 'ITEM_VALUE' field from the DSS result
            # tag_value = dss_result.get('ITEM_VALUE', None)
            
            # Log or print each tag and its value
            print('Tag: {}, Value: {}'.format(str(tag_name),str(tag_value)))
            logging.info('Tag: {}, Value: {}'.format(str(tag_name),str(tag_value)))

            # Store the tag and its value in the dictionary
            tag_values[tag_name] = tag_value

        return tag_values
    except sqlite3.Error as db_err:
        logging.error('Database error: {}'.format(str(db_err)))
        print('Database error: {}'.format(str(db_err)))
        return None
    except Exception as e:
        logging.error('Error reading tags: {}'.format(str(e)))
        print('Error reading tags: {}'.format(str(e)))
        return None

def get_hour_start_datetime(dt=None):
    """
    Returns a datetime object rounded down to the start of the hour (minute=0, second=0, microsecond=0).
    
    Args:
        dt: Optional datetime object. If None, uses current time.
    
    Returns:
        datetime: Datetime rounded down to the start of the hour.
    """
    if dt is None:
        dt = datetime.now()
    return dt.replace(minute=0, second=0, microsecond=0)

def call_create_api(tag_values, ci_datetime=None):
    """
    Sends the tag data to the API at http://localhost:5000/api/insert-data.
    
    Args:
        tag_values (dict): A dictionary of tag names and their corresponding values.
        ci_datetime: Optional datetime object. If None, uses current hour start.
    """
    # Define the API endpoint
    api_url = "http://localhost:5000/api/insert-data"

    # Use provided datetime or round current time to hour start
    if ci_datetime is None:
        ci_datetime = get_hour_start_datetime()
    else:
        ci_datetime = get_hour_start_datetime(ci_datetime)

    # Prepare the payload for the API request
    payload = {
        "license_key": "your_license_key_here",  # Replace with actual license key
        "ci_datetime": ci_datetime.strftime('%Y-%m-%d %H:%M:%S'),
        "tags": [value for value in tag_values.values()]  # Convert values to string
    }


    try:
        # Log the success response
        logging.info("payload: {}".format(payload))
        print("payload: {}".format(payload))
        # Send the POST request to the API
        response = requests.post(api_url, json=payload)

        # Raise an error for unsuccessful status codes
        response.raise_for_status()

        # Log the success response
        logging.info("Data successfully sent to API. Response: {}".format(response.text))
        print("Data successfully sent to API. Response: {}".format(response.text))
    except HTTPError as http_err:
        logging.error("HTTP error occurred: {}".format(http_err))
        print("HTTP error occurred: {}".format(http_err))
    except Timeout as timeout_err:
        logging.error("Request timed out: {}".format(timeout_err))
        print("Request timed out: {}".format(timeout_err))
    except RequestException as req_err:
        logging.error("Request error occurred: {}".format(req_err))
        print("Request error occurred: {}".format(req_err))
    except Exception as e:
        logging.error("An error occurred while sending data to API: {}".format(e))
        print("An error occurred while sending data to API: {}".format(e))

def wait_until_next_hour():
    """
    Sleeps the program until the start of the next hour (e.g., 01:00 if current time is 00:15).
    """
    current_time = datetime.now()
    # Calculate the time until the next hour
    next_hour = (current_time.replace(second=0, microsecond=0, minute=0) + timedelta(hours=1))
    time_to_sleep = (next_hour - current_time).total_seconds()

    print("Waiting until next hour: {}".format(next_hour))
    logging.info("Waiting until next hour: {}".format(next_hour))

    time.sleep(time_to_sleep)

def wait_until_next_hour_count_down():
    """
    Pauses the execution of the script until the start of the next full hour,
    and shows a countdown timer in seconds.
    """
    now = datetime.now()
    # Calculate how many seconds remain until the next hour
    next_hour = (now + timedelta(hours=1)).replace(minute=0, second=0, microsecond=0)
    wait_seconds = int((next_hour - now).total_seconds())
    
    print ("Waiting until the next full hour: {}".format(next_hour.strftime('%Y-%m-%d %H:%M:%S')))
    
    # Countdown loop
    while wait_seconds > 0:
        mins, secs = divmod(wait_seconds, 60)
        time_format = '{:02d}:{:02d}'.format(mins, secs)
        print('\rCountdown: {}'.format(time_format), end='', flush=True)
        time.sleep(1)
        wait_seconds -= 1
    
    print("\nNow it's the next hour!")

def try_connect_dss(max_retries=3, wait_time=60):
    """
    Tries to connect to the DSS system, with a maximum of `max_retries` retries and
    `wait_time` seconds between retries.
    
    Args:
        max_retries (int): The maximum number of retry attempts (default 3).
        wait_time (int): The wait time between retries in seconds (default 60).
    
    Returns:
        conn: The DSS connection object if successful, None otherwise.
    """
    retries = 0
    conn = None
    while retries < max_retries:
        try:
            print ("Attempting to connect to DSS...")
            conn = dss.connect()
            logging.info('CI DSS CONNECTED')
            print ('[{}] CI DSS CONNECTED ... '.format(datetime.now()))
            return conn  # Return the connection if successful
        except Exception as e:
            retries += 1
            logging.error('Failed to connect to DSS: {}'.format(str(e)))
            print ('[{}] Failed to connect to DSS (attempt {}/{}): {}'.format(datetime.now(), retries, max_retries, str(e)))
            if retries < max_retries:
                print ('Retrying in {} seconds...'.format(wait_time))
                time.sleep(wait_time)
            else:
                logging.error('Exceeded maximum retry attempts. Exiting...')
                print ('Exceeded maximum retry attempts. Exiting...')
                sys.exit(1)
    return conn

def main():
    """Entry point for service-readtag (used by __main__ and by main.exe launcher)."""
    if dss is None:
        print("service-readtag: Module 'dss' not found. Install the DSS library into api\\.venv then restart PM2.")
        while True:
            time.sleep(60)
            print("service-readtag: waiting for DSS module...")

    print("START OPC CLIENT NOW !! !! >>>>>>>>>>>>>>>>>>>>>>>>>>")

    setup_logging()

    logging.info('START OPC CLIENT NOW !! !! >>>>>>>>>>>>>>>>>>>>>>>>>>')
    print('[{}] START OPC CLIENT NOW !! !! >>>>>>>>>>>>>>>>>>>>>>>>>> '.format(datetime.now()))
    logging.info('OPC CLIENT CONNECTING ... ')
    print('[{}] OPC CLIENT CONNECTING ... '.format(datetime.now()))

    # Try to connect to DSS with retries
    conn = try_connect_dss()

    while True:
        try:
            # Get the current hour start time (rounded down to :00:00)
            current_datetime = get_hour_start_datetime()
            tag_data = call_read_tags(conn, current_datetime)
            if tag_data:
                # Use the rounded hour start time for API call
                call_create_api(tag_data, current_datetime)

            # Wait until the start of the next hour
            print ("Current time: {}".format(datetime.now().strftime('%Y-%m-%d %H:%M:%S')))
            wait_until_next_hour_count_down()
            current_datetime = get_hour_start_datetime()
            print ("Now it's the next hour: {}".format(current_datetime.strftime('%Y-%m-%d %H:%M:%S')))

        except Exception as e:
            error_message = '{} : problem with script or manual: {}'.format(datetime.now().strftime('%Y-%m-%d %H:%M:%S'), e)
            logging.error(error_message)
            print (error_message)


if __name__ == "__main__":
    main() 
    