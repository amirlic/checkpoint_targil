# User Administrator Server

A Node.js Express server for user administration with MongoDB integration. This project provides a REST API for managing users with an admin panel interface.

## Features

- Create new users with encrypted passwords
- List all users (excluding passwords)
- Delete users by matching user details
- MongoDB integration with Mongoose
- CORS support for client applications
- Docker support

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or Docker)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd checkpoint-server
```

2. Install dependencies:
```bash
npm install
```

3. Start MongoDB (if using local installation):
```bash
mongod
```

Or use Docker:
```bash
docker-compose up -d
```

4. Start the server:
```bash
npm start
```

The server will run on `http://localhost:3000`

## API Endpoints

### Create User
- **POST** `/create`
- **Body**: `{ firstName, lastName, emailAddress, password }`
- **Response**: Created user details (without password)

### Get All Users
- **GET** `/users`
- **Response**: Array of all users (without passwords)

### Delete User
- **DELETE** `/users`
- **Body**: `{ firstName, lastName, emailAddress }`
- **Response**: Confirmation of deletion

## Environment Variables

- `MONGODB_URI`: MongoDB connection string (default: `mongodb://localhost:27017/userdb`)

## Docker Support

The project includes Docker configuration:

```bash
docker-compose up
```

This will start both the application and MongoDB in containers.

## Dependencies

- **express**: Web framework
- **bcrypt**: Password hashing
- **mongoose**: MongoDB object modeling
- **nodemon**: Development server (dev dependency)

## Project Structure

```
├── UserAdministratorServer.js  # Main server file
├── package.json               # Node.js dependencies
├── docker-compose.yml         # Docker configuration
├── Dockerfile                 # Docker image configuration
└── README.md                  # Project documentation
```

## License

MIT License
