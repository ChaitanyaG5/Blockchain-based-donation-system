# Database Connection Guide

This project requires a MongoDB database to store Donor and NGO information securely. The backend is configured to connect to MongoDB using the `MONGO_URI` environment variable.

You have two primary options for setting up your database:
1. **MongoDB Atlas (Cloud - Recommended)**: Free, easy to set up, and accessible from anywhere.
2. **MongoDB Local (Desktop)**: Runs entirely on your machine.

---

## Option 1: MongoDB Atlas (Recommended)

1. **Create an Account**: Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and sign up for a free account.
2. **Create a Cluster**: 
   - Click **Build a Database**.
   - Select the **M0 Free** shared cluster.
   - Choose a provider (e.g., AWS) and a region near you, then click **Create**.
3. **Set Up Database Access (Create User)**:
   - In the Quickstart menu (or under **Security > Database Access**), create a database user.
   - Enter a **Username** and a secure **Password**. 
   - *Note: Save this password somewhere secure, you will need it for the connection string.*
4. **Set Up Network Access (IP Whitelisting)**:
   - Under **Security > Network Access**, click **Add IP Address**.
   - Click **Allow Access from Anywhere** (which adds `0.0.0.0/0`). This is easiest for local development.
   - Click **Confirm**.
5. **Get the Connection String**:
   - Go back to your Cluster overview (**Database > Clusters**) and click **Connect**.
   - Choose **Connect your application** or **Drivers**.
   - Copy the provided connection string. It will look something like this:
     `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. **Update your Environment Variables**:
   - Open the `d:\project vi sem\backend\.env` file.
   - Replace the `MONGO_URI` value with your new connection string.
   - **Important**: Replace `<password>` in the string with the actual password you created in Step 3 (remove the `<` and `>`). 
   - You can also optionally insert a database name (like `NGO`) before the `?` so that it reads `...mongodb.net/NGO?retryWrites=true...`.

---

## Option 2: Local MongoDB

If you prefer to run the database locally without requiring an internet connection:

1. **Download MongoDB Community Server**: Go to the [MongoDB Download Center](https://www.mongodb.com/try/download/community) and download the installer for Windows.
2. **Install**: Run the installer and follow the standard instructions. Make sure to choose "Install MongoDB as a Service" so it runs quietly in the background. (You can also optionally install MongoDB Compass for a visual interface).
3. **Start the Service**: The MongoDB service should start automatically after installation.
4. **Update your Environment Variables**:
   - The default local connection string is already set up in your `backend\.env` file. Simply ensure it looks like this:
     `MONGO_URI=mongodb://localhost:27017/NGO`
