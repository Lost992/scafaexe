from flask import Flask, request, jsonify, g, send_from_directory
from flask_restx import Api, Resource, fields
from flask_swagger_ui import get_swaggerui_blueprint
from flask_cors import CORS
from otp_service import OTPService  # type: ignore
import logging
from datetime import datetime
import os
import ci_data
from auth import login_user, register_user, require_auth, get_user_by_id as get_auth_user, get_user_permissions, verify_token
from user_manager import get_all_users, get_user_by_id, create_user, update_user, delete_user, bulk_delete_users
from role_manager import get_all_roles, get_role_by_id, create_role, update_role, delete_role, bulk_delete_roles, get_all_permissions, get_role_permissions
from connection_manager import save_connection_settings, get_connection_settings, test_connection, get_available_drivers, SQL_SERVER_DRIVERS
from status_manager import get_status, update_status
from tag_manager import get_all_tags, get_tag_by_id, create_tag, update_tag, delete_tag
from network_manager import get_network_interfaces, configure_interface, get_interface_status, get_all_interfaces_status, delete_interface_config, test_interface_connectivity

# 5000 = API (frontend / service-readtag), 5001 = backoffice (set by PM2 ecosystem APP_MODE)
APP_MODE = os.environ.get('APP_MODE', 'api')

app = Flask(__name__)
# Enable CORS with specific configuration for frontend
CORS(app, 
     origins=["https://scada-linker.app:8081", "https://scada-linker.app:3000", "https://api.scada-linker.app:5000", "https://api.scada-linker.app:5001", "https://scada-linker.app", "https://api.scada-linker.app", "https://localhost:3000", "https://localhost:8081", "https://127.0.0.1:3000", "https://127.0.0.1:8081", "https://localhost:5000", "https://localhost:5001", "http://scada-linker.app:3000", "http://scada-linker.app:8081", "http://api.scada-linker.app:5000", "http://api.scada-linker.app:5001", "http://localhost:3000", "http://localhost:8081", "http://localhost:5000", "http://localhost:5001"],
     methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
     allow_headers=["Content-Type", "Authorization", "X-Requested-With"],
     supports_credentials=True)

SWAGGER_URL = '/swagger'
API_URL = '/static/swagger.json'  # Path to your Swagger JSON file

_swagger_name = "SCADA LINKER API" if APP_MODE == "api" else "SCADA LINKER Backoffice"
swagger_ui_blueprint = get_swaggerui_blueprint(
    SWAGGER_URL,
    API_URL,
    config={
        'app_name': _swagger_name
    }
)

app.register_blueprint(swagger_ui_blueprint, url_prefix=SWAGGER_URL)
otp_service = OTPService()

# Handle OPTIONS requests for CORS preflight
@app.before_request
def handle_preflight():
    if request.method == "OPTIONS":
        origin = request.headers.get('Origin')
        # Allow requests from frontend origins (HTTPS and HTTP)
        allowed_origins = ["https://scada-linker.app:8081", "https://scada-linker.app:3000", "https://api.scada-linker.app:5000", "https://api.scada-linker.app:5001", "https://scada-linker.app", "https://api.scada-linker.app", "https://localhost:3000", "https://localhost:8081", "https://127.0.0.1:3000", "https://127.0.0.1:8081", "https://localhost:5000", "https://localhost:5001", "http://scada-linker.app:3000", "http://scada-linker.app:8081", "http://api.scada-linker.app:5000", "http://api.scada-linker.app:5001", "http://localhost:3000", "http://localhost:8081", "http://localhost:5000", "http://localhost:5001"]
        if origin in allowed_origins:
            response = jsonify({})
            response.headers.add("Access-Control-Allow-Origin", origin)
            response.headers.add('Access-Control-Allow-Headers', "Content-Type, Authorization, X-Requested-With")
            response.headers.add('Access-Control-Allow-Methods', "GET, POST, PUT, DELETE, OPTIONS, PATCH")
            response.headers.add('Access-Control-Allow-Credentials', "true")
            return response
        else:
            # For other origins, return empty response
            return jsonify({}), 200

api = Api(
    app,
    prefix='',
    title=_swagger_name,
    version='1.0',
    description='Main API for frontend and service-readtag.' if APP_MODE == 'api' else 'Backoffice API.'
)

# Define API models
otp_model = api.model('OTP', {
    'license_key': fields.String(required=True, description='The license key'),
    'otp': fields.Integer(required=True, description='The OTP')
})

login_model = api.model('Login', {
    'email': fields.String(required=True, description='User email'),
    'password': fields.String(required=True, description='User password'),
    'remember': fields.Boolean(description='Remember me')
})

register_model = api.model('Register', {
    'name': fields.String(required=True, description='User name'),
    'email': fields.String(required=True, description='User email'),
    'password': fields.String(required=True, description='User password'),
    'password_confirmation': fields.String(required=True, description='Password confirmation'),
    'about': fields.String(description='About user')
})

user_model = api.model('User', {
    'name': fields.String(required=True),
    'email': fields.String(required=True),
    'password': fields.String(required=True),
    'about': fields.String(),
    'role': fields.String(description='Role name (e.g., admin, user)')
})

role_model = api.model('Role', {
    'title': fields.String(required=True),
    'description': fields.String(required=True),
    'permissions': fields.List(fields.Integer, description='List of permission IDs')
})

settings_model = api.model('Settings', {
    'server_address': fields.String(required=True),
    'port': fields.String(required=True),
    'database_name': fields.String(required=True),
    'username': fields.String(required=True),
    'password': fields.String(required=True),
    'sql_version': fields.String(required=True),
    'custom_driver': fields.String(description='Custom ODBC driver name (optional)')
})

status_model = api.model('Status', {
    'is_running': fields.Boolean(description='Whether SCADA LINKER is currently reading tags'),
    'pid': fields.Integer(description='Process ID if running'),
    'last_start_time': fields.String(description='Last start time'),
    'last_stop_time': fields.String(description='Last stop time'),
    'last_read_time': fields.String(description='Last time tags were read'),
    'total_tags_read': fields.Integer(description='Total number of tags read'),
    'last_error': fields.String(description='Last error message if any'),
    'updated_at': fields.String(description='Last update timestamp')
})

tag_model = api.model('Tag', {
    'tag_no': fields.String(required=True, description='Tag number'),
    'tag_install': fields.String(required=True, description='Tag installation'),
    'tag_unit': fields.String(required=True, description='Tag unit'),
    'tag': fields.String(required=True, description='Tag identifier'),
    'tag_name': fields.String(required=True, description='Tag name'),
    'tag_description': fields.String(description='Tag description'),
    'tag_scada_item_rep': fields.String(required=True, description='SCADA item representation'),
    'tag_item_type': fields.String(required=True, description='Item type'),
    'tag_value_format': fields.String(required=True, description='Value format'),
    'is_active': fields.Boolean(description='Is tag active', default=True)
})

message_model = api.model('Message', {
    'message': fields.String(description='Response message')
})

@api.route('/mode')
class Mode(Resource):
    """Return API mode: api (5000) or backoffice (5001). For frontend/service to detect which instance they are calling."""
    @api.response(200, 'OK')
    def get(self):
        return {
            'mode': APP_MODE,
            'port': os.environ.get('PORT', '5000'),
            'description': 'Main API for frontend and service-readtag.' if APP_MODE == 'api' else 'Backoffice API.'
        }, 200

@api.route('/generate-otp')
class GenerateOTP(Resource):
    @api.expect(otp_model)
    @api.response(200, 'Success', otp_model)
    @api.response(400, 'Error')
    def post(self):
        data = request.json
        license_key = data.get('license_key')
        if not license_key:
            api.abort(400, 'License key is required')
        otp = otp_service.generate_otp(license_key)
        return {'otp': otp}, 200

@api.route('/activate-license')
class ActivateLicense(Resource):
    @api.expect(otp_model)
    @api.response(200, 'Success', message_model)
    @api.response(400, 'Error')
    def post(self):
        data = request.json
        license_key = data.get('license_key')
        otp = data.get('otp')
        if not license_key or not otp:
            api.abort(400, 'License key and OTP are required')
        if otp_service.validate_otp(license_key, int(otp)):
            return {'message': 'License Activated Successfully'}, 200
        else:
            api.abort(400, 'Invalid OTP or License Key')

# Define the API model for request and response
insert_data_model = api.model('InsertData', {
    'license_key': fields.String(required=True, description='The license key'),
    'ci_datetime': fields.String(required=True, description='Date and time'),
    'tags': fields.List(fields.String, description='List of tag values (TagItem1 to TagItem166)', required=False)
})

# Insert data endpoint
@api.route('/insert-data')
class InsertData(Resource):
    @api.expect(insert_data_model)
    @api.response(200, 'Success', message_model)
    @api.response(400, 'Error')
    def post(self):
        try:
            data = request.json
            license_key = data.get('license_key')
            ci_datetime = data.get('ci_datetime')
            tags = data.get('tags', [])
            
            if not license_key or not ci_datetime:
                api.abort(400, 'License key and ci_datetime are required')

            # Ensure ci_datetime is in the correct format
            try:
                ci_datetime_obj = datetime.strptime(ci_datetime, '%Y-%m-%d %H:%M:%S')
            except ValueError:
                api.abort(400, 'ci_datetime format should be YYYY-MM-DD HH:MM:SS')

            # Construct tag_values dictionary from the provided tag list
            tag_values = {f'TagItem{i+1}': tags[i] if i < len(tags) else None for i in range(166)}
            

            # Insert data into ScadaData table using insert_scada_data function
            ci_data.insert_scada_data(tag_values, ci_datetime_obj)

            return {'message': 'Data inserted successfully'}, 200

        except Exception as e:
            logging.error(f"Error inserting data: {str(e)}")
            api.abort(500, 'Internal Server Error')

# ==================== Authentication Endpoints ====================

@api.route('/auth/login')
class AuthLogin(Resource):
    @api.expect(login_model)
    @api.response(200, 'Success')
    @api.response(401, 'Unauthorized')
    def post(self):
        data = request.json
        email = data.get('email')
        password = data.get('password')
        remember = data.get('remember', False)
        
        if not email or not password:
            api.abort(400, 'Email and password are required')
        
        result = login_user(email, password)
        if result:
            return result, 200
        else:
            api.abort(401, 'Invalid email or password')

@api.route('/auth/register')
class AuthRegister(Resource):
    @api.expect(register_model)
    @api.response(200, 'Success')
    @api.response(400, 'Bad Request')
    def post(self):
        data = request.json
        name = data.get('name')
        email = data.get('email')
        password = data.get('password')
        password_confirmation = data.get('password_confirmation')
        about = data.get('about', '')
        
        if not name or not email or not password:
            api.abort(400, 'Name, email and password are required')
        
        if password != password_confirmation:
            api.abort(400, 'Passwords do not match')
        
        result = register_user(name, email, password, about)
        if result:
            return result, 200
        else:
            api.abort(400, 'User already exists')

@api.route('/auth/logout')
class AuthLogout(Resource):
    @require_auth
    @api.response(200, 'Success')
    def post(self):
        return {'message': 'Logged out successfully'}, 200

@api.route('/auth/me')
class AuthMe(Resource):
    @require_auth
    @api.response(200, 'Success')
    def get(self):
        user = get_auth_user(g.current_user_id)
        if not user:
            api.abort(404, 'User not found')
        
        permissions = get_user_permissions(g.current_user_id)
        
        return {
            'user': {
                'id': user['id'],
                'name': user['name'],
                'email': user['email'],
                'about': user.get('about', ''),
                'role_name': user['role_name'],
                'permissions': permissions
            }
        }, 200

# ==================== Users Endpoints ====================

@api.route('/users')
class Users(Resource):
    @require_auth
    @api.response(200, 'Success')
    def get(self):
        """Get all users"""
        search = request.args.get('search', '')
        sort = request.args.get('sort', '')
        
        users = get_all_users(search=search, sort=sort)
        return {'data': users}, 200
    
    @require_auth
    @api.expect(user_model)
    @api.response(201, 'Created')
    @api.response(400, 'Bad Request')
    def post(self):
        """Create a new user"""
        data = request.json
        name = data.get('name')
        email = data.get('email')
        password = data.get('password')
        about = data.get('about', '')
        role_name = data.get('role') or data.get('role_name', 'user')
        
        if not name or not email or not password:
            api.abort(400, 'Name, email and password are required')
        
        user = create_user(name, email, password, about, role_name)
        if user:
            return user, 201
        else:
            api.abort(400, 'User already exists')

@api.route('/users/<int:user_id>')
class User(Resource):
    @require_auth
    @api.response(200, 'Success')
    @api.response(404, 'Not Found')
    def get(self, user_id):
        """Get user by ID"""
        user = get_user_by_id(user_id)
        if not user:
            api.abort(404, 'User not found')
        return user, 200
    
    @require_auth
    @api.expect(user_model)
    @api.response(200, 'Success')
    @api.response(404, 'Not Found')
    def put(self, user_id):
        """Update user"""
        data = request.json
        role_name = data.get('role') or data.get('role_name')
        user = update_user(
            user_id,
            name=data.get('name'),
            email=data.get('email'),
            password=data.get('password'),
            about=data.get('about'),
            role_name=role_name
        )
        if user:
            return user, 200
        else:
            api.abort(404, 'User not found')
    
    @require_auth
    @api.response(200, 'Success')
    @api.response(404, 'Not Found')
    def delete(self, user_id):
        """Delete user"""
        if delete_user(user_id):
            return {'message': 'User deleted successfully'}, 200
        else:
            api.abort(404, 'User not found')

@api.route('/users/bulk')
class UsersBulkDelete(Resource):
    @require_auth
    @api.response(200, 'Success')
    def delete(self):
        data = request.json
        user_ids = data.get('ids', [])
        if not user_ids:
            api.abort(400, 'User IDs are required')
        
        deleted_count = bulk_delete_users(user_ids)
        return {'message': f'{deleted_count} users deleted successfully'}, 200

# ==================== Roles Endpoints ====================

@api.route('/roles')
class Roles(Resource):
    @require_auth
    @api.response(200, 'Success')
    def get(self):
        """Get all roles"""
        search = request.args.get('search', '')
        sort = request.args.get('sort', '')
        
        roles = get_all_roles(search=search, sort=sort)
        return {'data': roles}, 200
    
    @require_auth
    @api.expect(role_model)
    @api.response(201, 'Created')
    @api.response(400, 'Bad Request')
    def post(self):
        """Create a new role"""
        data = request.json
        title = data.get('title')
        description = data.get('description')
        permissions = data.get('permissions', [])
        
        if not title or not description:
            api.abort(400, 'Title and description are required')
        
        role = create_role(title, description, permissions)
        if role:
            return role, 201
        else:
            api.abort(400, 'Role already exists')

@api.route('/roles/<int:role_id>')
class Role(Resource):
    @require_auth
    @api.response(200, 'Success')
    @api.response(404, 'Not Found')
    def get(self, role_id):
        """Get role by ID"""
        role = get_role_by_id(role_id)
        if not role:
            api.abort(404, 'Role not found')
        return role, 200
    
    @require_auth
    @api.expect(role_model)
    @api.response(200, 'Success')
    @api.response(404, 'Not Found')
    def put(self, role_id):
        """Update role"""
        data = request.json
        role = update_role(
            role_id,
            title=data.get('title'),
            description=data.get('description'),
            permissions=data.get('permissions')
        )
        if role:
            return role, 200
        else:
            api.abort(404, 'Role not found or cannot be updated')
    
    @require_auth
    @api.response(200, 'Success')
    @api.response(404, 'Not Found')
    def delete(self, role_id):
        """Delete role"""
        if delete_role(role_id):
            return {'message': 'Role deleted successfully'}, 200
        else:
            api.abort(404, 'Role not found or cannot be deleted')

@api.route('/roles/bulk')
class RolesBulkDelete(Resource):
    @require_auth
    @api.response(200, 'Success')
    def delete(self):
        data = request.json
        role_ids = data.get('ids', [])
        if not role_ids:
            api.abort(400, 'Role IDs are required')
        
        deleted_count = bulk_delete_roles(role_ids)
        return {'message': f'{deleted_count} roles deleted successfully'}, 200

# ==================== Permissions Endpoints ====================

@api.route('/permissions')
class PermissionsList(Resource):
    @require_auth
    @api.response(200, 'Success')
    def get(self):
        permissions = get_all_permissions()
        return permissions, 200

@api.route('/roles/<int:role_id>/permissions')
class RolePermissions(Resource):
    @require_auth
    @api.response(200, 'Success')
    @api.response(404, 'Not Found')
    def get(self, role_id):
        role = get_role_by_id(role_id)
        if not role:
            api.abort(404, 'Role not found')
        
        permissions = get_role_permissions(role_id)
        return permissions, 200

# ==================== Settings Endpoints ====================

@api.route('/settings')
class Settings(Resource):
    @require_auth
    @api.response(200, 'Success')
    def get(self):
        """Get connection settings"""
        settings = get_connection_settings()
        # Don't return password in response
        settings['password'] = '***' if settings.get('password') else ''
        return settings, 200
    
    @require_auth
    @api.expect(settings_model)
    @api.response(200, 'Success')
    @api.response(400, 'Bad Request')
    def post(self):
        """Save connection settings"""
        data = request.json
        server_address = data.get('server_address')
        port = data.get('port')
        database_name = data.get('database_name')
        username = data.get('username')
        password = data.get('password')
        sql_version = data.get('sql_version')
        custom_driver = data.get('custom_driver')
        
        if not all([server_address, port, database_name, username, password, sql_version]):
            api.abort(400, 'All fields are required')
        
        save_connection_settings(server_address, port, database_name, username, password, sql_version, custom_driver)
        return {'message': 'Settings saved successfully'}, 200

@api.route('/settings/test')
class TestConnection(Resource):
    @require_auth
    @api.expect(settings_model)
    @api.response(200, 'Success')
    @api.response(400, 'Bad Request')
    def post(self):
        """Test SQL Server connection"""
        data = request.json
        server_address = data.get('server_address')
        port = data.get('port')
        database_name = data.get('database_name')
        username = data.get('username')
        password = data.get('password')
        sql_version = data.get('sql_version')
        custom_driver = data.get('custom_driver')
        
        if not all([server_address, port, database_name, username, password, sql_version]):
            api.abort(400, 'All fields are required')
        
        result = test_connection(server_address, port, database_name, username, password, sql_version, custom_driver)
        return result, 200

@api.route('/settings/drivers')
class AvailableDrivers(Resource):
    @require_auth
    @api.response(200, 'Success')
    def get(self):
        """Get available ODBC drivers on the system"""
        drivers = get_available_drivers()
        sql_versions = list(SQL_SERVER_DRIVERS.keys())
        return {
            'available_drivers': drivers,
            'sql_versions': sql_versions,
            'driver_mapping': SQL_SERVER_DRIVERS
        }, 200

# ==================== Network Endpoints ====================

network_interface_model = api.model('NetworkInterface', {
    'interface_name': fields.String(required=True, description='Network interface name (e.g., eth0, eth1)'),
    'purpose': fields.String(required=True, description='Network purpose: OT or IT', enum=['OT', 'IT']),
    'ip_address': fields.String(description='IP address (required if not DHCP)'),
    'subnet_mask': fields.String(description='Subnet mask (required if not DHCP)'),
    'gateway': fields.String(description='Gateway address'),
    'dns_servers': fields.String(description='DNS servers (comma-separated)'),
    'is_dhcp': fields.Boolean(description='Use DHCP instead of static IP', default=False),
    'description': fields.String(description='Interface description')
})

@api.route('/network/interfaces')
class NetworkInterfaces(Resource):
    @require_auth
    @api.response(200, 'Success')
    def get(self):
        """Get all network interfaces"""
        interfaces = get_network_interfaces()
        return {'interfaces': interfaces}, 200
    
    @require_auth
    @api.expect(network_interface_model)
    @api.response(200, 'Success')
    @api.response(400, 'Bad Request')
    def post(self):
        """Configure network interface"""
        data = request.json
        interface_name = data.get('interface_name')
        purpose = data.get('purpose')
        ip_address = data.get('ip_address')
        subnet_mask = data.get('subnet_mask')
        gateway = data.get('gateway')
        dns_servers = data.get('dns_servers')
        is_dhcp = data.get('is_dhcp', False)
        description = data.get('description')
        
        if not interface_name or not purpose:
            api.abort(400, 'Interface name and purpose are required')
        
        result = configure_interface(
            interface_name=interface_name,
            purpose=purpose,
            ip_address=ip_address,
            subnet_mask=subnet_mask,
            gateway=gateway,
            dns_servers=dns_servers,
            is_dhcp=is_dhcp,
            description=description
        )
        
        if result.get('success'):
            return result, 200
        else:
            api.abort(400, result.get('message', 'Failed to configure interface'))

@api.route('/network/interfaces/<string:interface_name>')
class NetworkInterface(Resource):
    @require_auth
    @api.response(200, 'Success')
    @api.response(404, 'Not Found')
    def get(self, interface_name):
        """Get network interface status"""
        status = get_interface_status(interface_name)
        if not status:
            api.abort(404, 'Interface not found')
        return status, 200
    
    @require_auth
    @api.expect(network_interface_model)
    @api.response(200, 'Success')
    @api.response(400, 'Bad Request')
    def put(self, interface_name):
        """Update network interface configuration"""
        data = request.json
        purpose = data.get('purpose')
        ip_address = data.get('ip_address')
        subnet_mask = data.get('subnet_mask')
        gateway = data.get('gateway')
        dns_servers = data.get('dns_servers')
        is_dhcp = data.get('is_dhcp', False)
        description = data.get('description')
        
        result = configure_interface(
            interface_name=interface_name,
            purpose=purpose,
            ip_address=ip_address,
            subnet_mask=subnet_mask,
            gateway=gateway,
            dns_servers=dns_servers,
            is_dhcp=is_dhcp,
            description=description
        )
        
        if result.get('success'):
            return result, 200
        else:
            api.abort(400, result.get('message', 'Failed to update interface'))
    
    @require_auth
    @api.response(200, 'Success')
    @api.response(404, 'Not Found')
    def delete(self, interface_name):
        """Delete network interface configuration"""
        result = delete_interface_config(interface_name)
        if result.get('success'):
            return result, 200
        else:
            api.abort(404, result.get('message', 'Interface not found'))

@api.route('/network/interfaces/<string:interface_name>/test')
class TestNetworkInterface(Resource):
    @require_auth
    @api.response(200, 'Success')
    @api.response(404, 'Not Found')
    def post(self, interface_name):
        """Test network interface connectivity"""
        data = request.json or {}
        target_host = data.get('target_host')
        
        result = test_interface_connectivity(interface_name, target_host)
        return result, 200

@api.route('/network/status')
class NetworkStatus(Resource):
    @require_auth
    @api.response(200, 'Success')
    def get(self):
        """Get status for all network interfaces"""
        statuses = get_all_interfaces_status()
        return {'interfaces': statuses}, 200

@api.route('/status')
class Status(Resource):
    @require_auth
    @api.marshal_with(status_model)
    @api.response(200, 'Success')
    def get(self):
        """Get SCADA LINKER status - whether tag reading service is running"""
        status = get_status()
        return status, 200

# ==================== Tags Endpoints ====================

@api.route('/tags')
class Tags(Resource):
    @require_auth
    @api.response(200, 'Success')
    def get(self):
        """Get all tags"""
        tags = get_all_tags()
        return tags, 200
    
    @require_auth
    @api.expect(tag_model)
    @api.response(201, 'Created')
    @api.response(400, 'Bad Request')
    def post(self):
        """Create a new tag"""
        data = request.json
        tag_no = data.get('tag_no')
        tag_install = data.get('tag_install')
        tag_unit = data.get('tag_unit')
        tag = data.get('tag')
        tag_name = data.get('tag_name')
        tag_description = data.get('tag_description', '')
        tag_scada_item_rep = data.get('tag_scada_item_rep')
        tag_item_type = data.get('tag_item_type')
        tag_value_format = data.get('tag_value_format')
        is_active = data.get('is_active', True)
        
        if not all([tag_no, tag_install, tag_unit, tag, tag_name, tag_scada_item_rep, tag_item_type, tag_value_format]):
            api.abort(400, 'All required fields must be provided')
        
        tag_obj = create_tag(tag_no, tag_install, tag_unit, tag, tag_name, tag_description, 
                            tag_scada_item_rep, tag_item_type, tag_value_format, is_active)
        return tag_obj, 201

@api.route('/tags/<int:tag_id>')
class Tag(Resource):
    @require_auth
    @api.response(200, 'Success')
    @api.response(404, 'Not Found')
    def get(self, tag_id):
        """Get a tag by ID"""
        tag = get_tag_by_id(tag_id)
        if tag:
            return tag, 200
        else:
            api.abort(404, 'Tag not found')
    
    @require_auth
    @api.expect(tag_model)
    @api.response(200, 'Success')
    @api.response(404, 'Not Found')
    def put(self, tag_id):
        """Update a tag"""
        data = request.json
        tag_no = data.get('tag_no')
        tag_install = data.get('tag_install')
        tag_unit = data.get('tag_unit')
        tag = data.get('tag')
        tag_name = data.get('tag_name')
        tag_description = data.get('tag_description', '')
        tag_scada_item_rep = data.get('tag_scada_item_rep')
        tag_item_type = data.get('tag_item_type')
        tag_value_format = data.get('tag_value_format')
        is_active = data.get('is_active', True)
        
        if not all([tag_no, tag_install, tag_unit, tag, tag_name, tag_scada_item_rep, tag_item_type, tag_value_format]):
            api.abort(400, 'All required fields must be provided')
        
        tag_obj = update_tag(tag_id, tag_no, tag_install, tag_unit, tag, tag_name, tag_description, 
                            tag_scada_item_rep, tag_item_type, tag_value_format, is_active)
        if tag_obj:
            return tag_obj, 200
        else:
            api.abort(404, 'Tag not found')
    
    @require_auth
    @api.response(200, 'Success')
    @api.response(404, 'Not Found')
    def delete(self, tag_id):
        """Delete a tag"""
        tag = get_tag_by_id(tag_id)
        if tag:
            delete_tag(tag_id)
            return {'message': 'Tag deleted successfully'}, 200
        else:
            api.abort(404, 'Tag not found')

# Serve static files from frontend build (for production)
# In development, frontend runs separately on Vite dev server
def get_frontend_path():
    """Get the path to frontend build directory"""
    current_dir = os.path.dirname(os.path.abspath(__file__))
    frontend_build = os.path.join(current_dir, '..', 'manage', 'webapp', 'frontend', 'dist')
    return frontend_build if os.path.exists(frontend_build) else None

frontend_path = get_frontend_path()

# Serve static files from frontend build
if frontend_path:
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve_frontend(path):
        """Serve frontend static files"""
        # Don't serve API routes or Swagger
        if path.startswith(('auth/', 'users', 'roles', 'permissions', 'settings', 'status', 'tags', 'swagger', 'static/', 'generate-otp', 'activate-license', 'insert-data')):
            return None  # Let Flask-RESTX handle these routes
        
        if path and os.path.exists(os.path.join(frontend_path, path)):
            return send_from_directory(frontend_path, path)
        else:
            # Serve index.html for React Router
            return send_from_directory(frontend_path, 'index.html')

def run_server():
    """Run Flask server (used by __main__ and by main.exe launcher)."""
    import ssl

    port = int(os.environ.get('PORT', 5000))
    use_http = os.environ.get('USE_HTTP', '').lower() in ('1', 'true', 'yes')
    cert_path = os.path.join(os.path.dirname(__file__), 'certs', 'scada-linker.app.pem')
    key_path = os.path.join(os.path.dirname(__file__), 'certs', 'scada-linker.app-key.pem')
    has_ssl = not use_http and os.path.exists(cert_path) and os.path.exists(key_path)

    print("=" * 60)
    print("SCADA LINKER API Server")
    print("=" * 60)

    if has_ssl:
        print("Running in HTTPS mode with mkcert certificates")
        print(f"\nServer running on:")
        print(f"  HTTPS: https://api.scada-linker.app:{port}")
        print(f"  HTTPS: https://localhost:{port}")
        print("=" * 60)
        ssl_context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        ssl_context.load_cert_chain(cert_path, key_path)
        app.run(debug=False, host='0.0.0.0', port=port, ssl_context=ssl_context)
    else:
        if use_http:
            print("Running in HTTP mode (USE_HTTP=1)")
        else:
            print("SSL certificates not found. Running in HTTP mode")
            print("To enable HTTPS, run: cd certs && mkcert scada-linker.app api.scada-linker.app localhost 127.0.0.1")
        print(f"\nServer running on:")
        print(f"  HTTP:  http://api.scada-linker.app:{port}")
        print(f"  HTTP:  http://localhost:{port}")
        print("=" * 60)
        app.run(debug=False, host='0.0.0.0', port=port)


if __name__ == '__main__':
    run_server()