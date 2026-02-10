const WebSocket = require('ws');
const mongoose = require('mongoose');


mongoose.connect('mongodb://127.0.0.1:27017/chatdb')
  .then(() => console.log(' MongoDB connected'))
  .catch(err => console.error(' MongoDB error:', err));


const messageSchema = new mongoose.Schema({
  sender: String,
  message: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Message = mongoose.model('Message', messageSchema);

const wss = new WebSocket.Server({ port: 3000 });

console.log('WebSocket server running on ws://localhost:3000');

wss.on('connection', (ws) => {
  console.log('Client connected');

  ws.on('message', async (data) => {
    try {
      const parsed = JSON.parse(data);
      console.log('Received:', parsed);

      const savedMessage = await Message.create(parsed);

      ws.send(JSON.stringify({
        status: 'saved',
        data: savedMessage
      }));
    } catch (err) {
      console.error(' Error:', err.message);
      ws.send(JSON.stringify({ error: err.message }));
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
  });
});
