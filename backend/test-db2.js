import mongoose from 'mongoose';

const testConn2 = async () => {
    const srvUri = 'mongodb+srv://chaitanyaghode123_db_user:TcXeex2sawZsJGoJ@cluster0.iqhxcyl.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
    console.log('Testing connection to SRV URI:', srvUri);
    try {
        await mongoose.connect(srvUri, { serverSelectionTimeoutMS: 5000 });
        console.log('SUCCESS: MongoDB Connected with SRV URI');
        process.exit(0);
    } catch (err) {
        console.error('FAILURE: MongoDB Connection Error with SRV URI:', err.message);
        process.exit(1);
    }
};

testConn2();
