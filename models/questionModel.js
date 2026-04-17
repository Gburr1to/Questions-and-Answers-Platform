var mongoose = require('mongoose');
var Schema   = mongoose.Schema;

var questionSchema = new Schema({
	'name' : String,
	'description' : String,
	'createdAt' : Date,
    'views' : {
        type: Number,
        default: 0
    },
	'postedBy' : {
		type: Schema.Types.ObjectId,
		ref: 'user'
	}
});

module.exports = mongoose.model('question', questionSchema);
