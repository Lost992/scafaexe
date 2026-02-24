# add virtual venv

"C:/Program Files/Python312/python.exe" -m venv .venv

# install 

"C:\Program Files\Python312\Scripts\pip3.exe"  install -r requirements.txt

# run api 

"C:/Program Files/Python312/python.exe" app.py


# make install file
pyinstaller --onefile --add-data "static;static" --add-data "templates;templates" --name OPC_NEXT_API_V1 app.py
