var mongoose = require('mongoose');
var Schema   = mongoose.Schema;

var commentSchema = new Schema({
	'body' : String,
    'upvotedBy' : [{
        type: Schema.Types.ObjectId,
        ref: 'user'
    }],
    'downvotedBy' : [{
        type: Schema.Types.ObjectId,
        ref: 'user'
    }],
	'isAccepted' : Boolean,
	'postedBy' : {
		type: Schema.Types.ObjectId,
	 	ref: 'user'
	},
	'onQuestion': {
		type: Schema.Types.ObjectId,
	 	ref: 'question'
	},
    'parentComment': {
        type: Schema.Types.ObjectId,
        ref: 'comment'
    },
    'createdAt': {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('comment', commentSchema);
