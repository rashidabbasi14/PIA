# MongoDB Connection Guide for Pakistan Investment Analytics

## Option 1: MongoDB Atlas (Cloud - Recommended for Beginners)

### Step 1: Create MongoDB Atlas Account
1. Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Click "Try Free" and create an account
3. Choose "Build a Database" → "FREE" (M0 Sandbox)
4. Select a cloud provider and region (choose closest to Pakistan)
5. Name your cluster (e.g., "pakistan-investments")

### Step 2: Configure Database Access
1. In Atlas dashboard, go to "Database Access"
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Username: `admin` (or your preferred username)
5. Password: Generate a secure password (save it!)
6. Database User Privileges: "Atlas admin"
7. Click "Add User"

### Step 3: Configure Network Access
1. Go to "Network Access"
2. Click "Add IP Address"
3. Choose "Allow Access from Anywhere" (0.0.0.0/0) for development
4. Click "Confirm"

### Step 4: Get Connection String
1. Go to "Database" → "Connect"
2. Choose "Connect your application"
3. Driver: Node.js, Version: 4.1 or later
4. Copy the connection string (looks like):
   ```
   mongodb+srv://admin:<password>@pakistan-investments.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 5: Update Your .env File
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://admin:YOUR_PASSWORD@pakistan-investments.xxxxx.mongodb.net/pakistan-investment-analytics?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=30d
```

**Replace:**
- `YOUR_PASSWORD` with the password you created
- `pakistan-investments.xxxxx` with your actual cluster name

---

## Option 2: Local MongoDB Installation

### For Windows:
1. **Download MongoDB Community Server**
   - Go to [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
   - Select Windows, MSI package
   - Download and run the installer

2. **Install MongoDB**
   - Run the .msi file
   - Choose "Complete" installation
   - Install MongoDB as a Service (recommended)
   - Install MongoDB Compass (GUI tool)

3. **Start MongoDB Service**
   ```cmd
   # MongoDB should start automatically as a service
   # To check if it's running:
   net start MongoDB
   ```

4. **Your .env file should be:**
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/pakistan-investment-analytics
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   JWT_EXPIRE=30d
   ```

### For macOS:
1. **Install using Homebrew**
   ```bash
   # Install Homebrew if you don't have it
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   
   # Install MongoDB
   brew tap mongodb/brew
   brew install mongodb-community
   ```

2. **Start MongoDB**
   ```bash
   # Start MongoDB service
   brew services start mongodb/brew/mongodb-community
   
   # Or run manually
   mongod --config /usr/local/etc/mongod.conf
   ```

### For Linux (Ubuntu/Debian):
1. **Install MongoDB**
   ```bash
   # Import MongoDB public GPG key
   wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
   
   # Create list file for MongoDB
   echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
   
   # Update package database
   sudo apt-get update
   
   # Install MongoDB
   sudo apt-get install -y mongodb-org
   ```

2. **Start MongoDB**
   ```bash
   # Start MongoDB service
   sudo systemctl start mongod
   
   # Enable MongoDB to start on boot
   sudo systemctl enable mongod
   
   # Check status
   sudo systemctl status mongod
   ```

---

## Option 3: Docker (For Advanced Users)

### Step 1: Install Docker
- Download Docker Desktop from [https://www.docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop)

### Step 2: Run MongoDB Container
```bash
# Pull and run MongoDB
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password123 \
  -v mongodb_data:/data/db \
  mongo:latest

# Your .env file:
MONGODB_URI=mongodb://admin:password123@localhost:27017/pakistan-investment-analytics?authSource=admin
```

---

## Testing Your Connection

### Step 1: Start Your Application
```bash
# In your project directory
npm run dev
```

### Step 2: Check the Console
You should see:
```
MongoDB connected successfully: your-cluster-name.xxxxx.mongodb.net
Server running on port 5000
```

### Step 3: Test API Endpoints
```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Should return:
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "environment": "development"
}
```

---

## Troubleshooting

### Common Issues:

1. **"option buffermaxentries is not supported"** ✅ FIXED
   - This error has been resolved in the latest server.js
   - Updated to use only supported Mongoose connection options

2. **"MongooseError: Operation buffering timed out"**
   - Check your internet connection
   - Verify MongoDB service is running (local) or Atlas cluster is active
   - Check if your IP is whitelisted in Atlas

3. **"Authentication failed"**
   - Double-check username/password in connection string
   - Ensure database user has proper permissions

4. **"Connection refused"**
   - For local: Check if MongoDB service is running
   - For Atlas: Check network access settings

5. **"Invalid connection string"**
   - Ensure no spaces in the connection string
   - Check that password doesn't contain special characters that need encoding

### Connection String Examples:

**Atlas (Cloud):**
```
mongodb+srv://username:password@cluster.xxxxx.mongodb.net/database-name?retryWrites=true&w=majority
```

**Local:**
```
mongodb://localhost:27017/database-name
```

**Local with Authentication:**
```
mongodb://username:password@localhost:27017/database-name?authSource=admin
```

---

## Creating Sample Data (Optional)

Once connected, you can create a test user:

### Step 1: Access MongoDB Shell
**Atlas:** Use MongoDB Compass or Atlas web interface
**Local:** 
```bash
mongosh  # or mongo for older versions
use pakistan-investment-analytics
```

### Step 2: Create Test User
```javascript
db.users.insertOne({
  firstName: "Demo",
  lastName: "User",
  email: "demo@example.com",
  password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.G", // demo123
  role: "user",
  status: "active",
  isEmailVerified: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

Now you can login with:
- Email: demo@example.com
- Password: demo123

---

## Next Steps

1. **Start the application:** `npm run dev`
2. **Open browser:** http://localhost:3000
3. **Login with demo credentials**
4. **Start adding investments!**

For any issues, check the console logs or refer to the main README.md file.