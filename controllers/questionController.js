var QuestionModel = require('../models/questionModel.js');
var CommentModel = require('../models/commentModel.js');

/**
 * questionController.js
 *
 * @description :: Server-side logic for managing questions.
 */
module.exports = {

    /**
     * questionController.list()
     */
    list: function (req, res) {
        QuestionModel.find()
            .populate('postedBy')
            .lean()
            .exec(function (err, questions) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when getting question.',
                    error: err
                });
            }

            // Za vsako vprašanje pridobimo število komentarjev
            let promises = questions.map(q => {
                return CommentModel.countDocuments({onQuestion: q._id, parentComment: null}).then(count => {
                    q.commentCount = count;
                    return q;
                });
            });

            Promise.all(promises).then(results => {
                return res.render('question/list', { questions: results, title: "Vsa vprašanja" });
            });
        });
    },

    /**
     * questionController.hot()
     */
    hot: function (req, res) {
        QuestionModel.find()
            .populate('postedBy')
            .lean()
            .exec(function (err, questions) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when getting questions.',
                    error: err
                });
            }

            let promises = questions.map(q => {
                return CommentModel.countDocuments({onQuestion: q._id, parentComment: null}).then(count => {
                    q.commentCount = count;
                    
                    // Izračun vročine: (ogledi + komentarji * 10) / (ure od nastanka + 1)
                    let hoursSinceCreated = Math.abs(new Date() - new Date(q.createdAt)) / 36e5;
                    q.hotness = (q.views + (count * 10)) / (hoursSinceCreated + 1);
                    return q;
                });
            });

            Promise.all(promises).then(results => {
                // Razvrstimo po vročini padajoče
                results.sort((a, b) => b.hotness - a.hotness);
                // Zaokrožimo na 2 decimalni mesti za prikaz
                results.forEach(q => {
                    q.hotness = q.hotness.toFixed(2);
                });
                //samo top 3
                let topQuestions = results.slice(0,3); 
                return res.render('question/list', { questions: topQuestions, title: "Vroča vprašanja", isHot: true });
            });
        });
    },

    /**
     * questionController.show()
     */
    show: function (req, res) {
        var id = req.params.id;

        // Povečamo število ogledov
        QuestionModel.findOneAndUpdate({_id: id}, {$inc: {views: 1}}, {new: true})
            .populate('postedBy')
            .exec(function (err, question) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when getting question.',
                    error: err
                });
            }

            if (!question) {
                return res.status(404).json({
                    message: 'No such question'
                });
            }

            CommentModel.find({onQuestion: id})
                .populate('postedBy')
                .sort({createdAt: 1})
                .lean()
                .exec(function(err, allComments){
                    if (err) {
                        return res.status(500).json({
                            message: 'Error when getting comments.',
                            error: err
                        });
                    }
                    
                    // Pre-izračun glasov
                    allComments.forEach(c => {
                        c.upvoteCount = c.upvotedBy ? c.upvotedBy.length : 0;
                        c.downvoteCount = c.downvotedBy ? c.downvotedBy.length : 0;
                    });

                    // Razvrstimo komentarje v gnezdno strukturo
                    let comments = allComments.filter(c => !c.parentComment);
                    let replies = allComments.filter(c => c.parentComment);
                    
                    comments.forEach(c => {
                        c.replies = replies.filter(r => r.parentComment.toString() === c._id.toString());
                    });

                    // Sortiranje glavnih komentarjev: sprejeti prvi, nato po datumu
                    comments.sort((a, b) => {
                        if (a.isAccepted) return -1;
                        if (b.isAccepted) return 1;
                        return 0;
                    });

                    res.render('question/show', { question: question, comments: comments });
                });
        });
    },

    showPostedBy: function (req, res) {
        var id = req.session.userId; 

        QuestionModel.find({postedBy: id})
            .populate('postedBy')
            .lean()
            .exec(function (err, questions) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when getting question.',
                    error: err
                });
            }

            let promises = questions.map(q => {
                return CommentModel.countDocuments({onQuestion: q._id, parentComment: null}).then(count => {
                    q.commentCount = count;
                    return q;
                });
            });

            Promise.all(promises).then(results => {
                return res.render('question/list', { questions: results, title: "Moja vprašanja" });
            });
        });
    },

    /**
     * questionController.create()
     */
    create: function (req, res) {
        var question = new QuestionModel({
            name : req.body.name,
            description : req.body.description,
            createdAt : new Date(),
            postedBy : req.session.userId,
            views: 0
        });

        question.save(function (err, question) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when creating question',
                    error: err
                });
            }

            res.redirect('/questions/' + question._id);
        });
    },

    /**
     * questionController.update()
     */
    update: function (req, res) {
        var id = req.params.id;

        QuestionModel.findOne({_id: id}, function (err, question) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when getting question',
                    error: err
                });
            }

            if (!question) {
                return res.status(404).json({
                    message: 'No such question'
                });
            }

            question.name = req.body.name ? req.body.name : question.name;
			question.description = req.body.description ? req.body.description : question.description;
			question.createdAt = req.body.createdAt ? req.body.createdAt : question.createdAt;
			question.postedBy = req.body.postedBy ? req.body.postedBy : question.postedBy;
			
            question.save(function (err, question) {
                if (err) {
                    return res.status(500).json({
                        message: 'Error when updating question.',
                        error: err
                    });
                }

                res.render('question/show', {question: question})
            });
        });
    },

    /**
     * questionController.remove()
     */
    remove: function (req, res) {
        var id = req.params.id;

        QuestionModel.findByIdAndRemove(id, function (err, question) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when deleting the question.',
                    error: err
                });
            }
            CommentModel.deleteMany({onQuestion: id}, function(err){
                if (err) {
                    console.log("Napaka pri brisanju komentarjev.");
                }
                res.redirect('/');
            })
        });
    },

    publish: function(req, res){
        return res.render('question/publish');
    }
};
