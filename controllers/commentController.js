var CommentModel = require('../models/commentModel.js');

/**
 * commentController.js
 *
 * @description :: Server-side logic for managing comments.
 */
module.exports = {

    /**
     * commentController.list()
     */
    list: function (req, res) {
        CommentModel.find(function (err, comments) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when getting comment.',
                    error: err
                });
            }

            return res.json(comments);
        });
    },

    /**
     * commentController.show()
     */
    show: function (req, res) {
        var id = req.params.id;

        CommentModel.findOne({_id: id}, function (err, comment) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when getting comment.',
                    error: err
                });
            }

            if (!comment) {
                return res.status(404).json({
                    message: 'No such comment'
                });
            }

            return res.json(comment);
        });
    },

    /**
     * commentController.create()
     */
    create: function (req, res) {
        var comment = new CommentModel({
			body : req.body.body,
			upvotedBy : [],
			downvotedBy : [],
			isAccepted : false,
			postedBy : req.body.postedBy,
            onQuestion : req.body.questionId,
            parentComment : req.body.parentComment || null
        });

        comment.save(function (err, comment) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when creating comment',
                    error: err
                });
            }

            return res.redirect('/questions/' + req.body.questionId);
        });
    },

    /**
     * commentController.update()
     */
    update: function (req, res) {
        var id = req.params.id;

        CommentModel.findOne({_id: id}, function (err, comment) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when getting comment',
                    error: err
                });
            }

            if (!comment) {
                return res.status(404).json({
                    message: 'No such comment'
                });
            }

            var performUpdate = function() {
                comment.body = req.body.body ? req.body.body : comment.body;
                comment.isAccepted = (req.body.isAccepted !== undefined) ? req.body.isAccepted : comment.isAccepted;

                comment.save(function (err, comment) {
                    if (err) {
                        return res.status(500).json({
                            message: 'Error when updating comment.',
                            error: err
                        });
                    }

                    return res.redirect('/questions/' + comment.onQuestion);
                });
            };

            if (req.body.isAccepted === true) {
                CommentModel.updateMany({ onQuestion: comment.onQuestion }, { isAccepted: false }, function (err) {
                    if (err) {
                        return res.status(500).json({
                            message: 'Error when resetting accepted comments.',
                            error: err
                        });
                    }
                    performUpdate();
                });
            } else {
                performUpdate();
            }
        });
    },

    /**
     * commentController.vote()
     */
    vote: function (req, res) {
        var id = req.params.id;
        var userId = req.session.userId;
        var voteType = req.body.voteType; // 'upvote' ali 'downvote'

        if (!userId) {
            return res.status(401).send("You must be logged in to vote.");
        }

        CommentModel.findById(id, function (err, comment) {
            if (err || !comment) {
                return res.status(500).json({ message: 'Error when voting.', error: err });
            }

            // Mongoose ID primerjava zahteva .toString() ali .equals()
            var upIndex = comment.upvotedBy.findIndex(id => id.toString() === userId.toString());
            var downIndex = comment.downvotedBy.findIndex(id => id.toString() === userId.toString());

            if (upIndex > -1) comment.upvotedBy.splice(upIndex, 1);
            if (downIndex > -1) comment.downvotedBy.splice(downIndex, 1);

            // Če uporabnik klikne na isto kot prej, smo že odstranili (toggle off)
            // Če je kliknil nekaj novega, dodamo (toggle on)
            if (voteType === 'upvote' && upIndex === -1) {
                comment.upvotedBy.push(userId);
            } else if (voteType === 'downvote' && downIndex === -1) {
                comment.downvotedBy.push(userId);
            }

            comment.save(function (err) {
                if (err) return res.status(500).json({ message: 'Error saving vote.', error: err });
                return res.redirect('/questions/' + comment.onQuestion);
            });
        });
    },

    /**
     * commentController.remove()
     */
    remove: function (req, res) {
        var id = req.params.id;

        CommentModel.findByIdAndRemove(id, function (err, comment) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when deleting the comment.',
                    error: err
                });
            }

            if (!comment) {
                return res.status(404).json({
                    message: 'Komentar ne obstaja'
                });
            }

            return res.redirect('/questions/' + comment.onQuestion);
        });
    }
};
