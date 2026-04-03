const mongoose = require('mongoose');
mongoose.connect('mongodb://admin:SecretPass123!@127.0.0.1:27018/gamehub?authSource=admin').then(async () => {
  const model = mongoose.connection.db.collection('gamescores');
  const result = await model.aggregate([
      { $sort: { score: -1 } },
      {
        $group: {
          _id: '$userId',
          score: { $max: '$score' },
          docId: { $first: '$_id' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: '$docId',
          score: 1,
          userId: {
            _id: { $ifNull: ['$user._id', '$_id'] },
            username: { $ifNull: ['$user.username', 'Unknown User'] }
          }
        }
      }
  ]).toArray();
  console.log('Result:', JSON.stringify(result, null, 2));
  process.exit(0);
});
