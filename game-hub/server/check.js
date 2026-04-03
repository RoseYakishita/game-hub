const mongoose = require('mongoose');
mongoose.connect('mongodb://admin:SecretPass123!@127.0.0.1:27018/gamehub?authSource=admin').then(async () => {
  const scores = await mongoose.connection.db.collection('gamescores').find({}).toArray();
  console.log('scores:', JSON.stringify(scores, null, 2));
  const users = await mongoose.connection.db.collection('users').find({}).toArray();
  console.log('users:', JSON.stringify(users, null, 2));
  process.exit(0);
});
