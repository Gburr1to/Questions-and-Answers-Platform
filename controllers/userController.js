var UserModel = require('../models/userModel.js');
var QuestionModel = require('../models/questionModel.js');
var CommentModel = require('../models/commentModel.js');
var multer = require('multer');
var upload = multer({dest: 'public/images/'});
var fs = require('fs');
var path = require('path');

/**
 * userController.js
 *
 * @description :: Server-side logic for managing users.
 */
module.exports = {
    upload: upload,

    /**
     * userController.list()
     */
    list: function (req, res) {
        UserModel.find(function (err, users) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when getting user.',
                    error: err
                });
            }

            return res.json(users);
        });
    },

    /**
     * userController.show()
     */
    show: function (req, res) {
        var id = req.params.id;
        renderProfile(id, req, res);
    },

    /**
     * userController.create()
     */
    create: function (req, res) {
        var user = new UserModel({
			username : req.body.username,
			password : req.body.password,
			email : req.body.email,
            imagePath: null
        });

        user.save(function (err, user) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when creating user',
                    error: err
                });
            }

            //return res.status(201).json(user);
            return res.redirect('/users/login');
        });
    },

    /**
     * userController.update()
     */
    update: function (req, res) {
        var id = req.params.id;
        if (id != req.session.userId){
            return res.status(204).json();
        }

        UserModel.findOne({_id: id}, function (err, user) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when getting user',
                    error: err
                });
            }

            if (!user) {
                return res.status(404).json({
                    message: 'No such user'
                });
            }

            //odstranimo datoteko s prejšnjo sliko
            if (req.file){
                if (user.imagePath) {
                    var oldPath = path.join(__dirname, '..', 'public', user.imagePath);
                    if (fs.existsSync(oldPath)) {
                        fs.unlinkSync(oldPath);
                    }
                }
                user.imagePath = "/images/"+req.file.filename;
            }
            user.username = req.body.username ? req.body.username : user.username;
			user.password = req.body.password ? req.body.password : user.password;
			user.email = req.body.email ? req.body.email : user.email;
			
            user.save(function (err, user) {
                if (err) {
                    return res.status(500).json({
                        message: 'Error when updating user.',
                        error: err
                    });
                }

                res.redirect('/users/profile');
            });
        });
    },

    /**
     * userController.remove()
     */
    remove: function (req, res) {
        var id = req.params.id;

        UserModel.findByIdAndRemove(id, function (err, user) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when deleting the user.',
                    error: err
                });
            }

            return res.status(204).json();
        });
    },

    showRegister: function(req, res){
        res.render('user/register');
    },

    showLogin: function(req, res){
        res.render('user/login');
    },

    login: function(req, res, next){
        UserModel.authenticate(req.body.username, req.body.password, function(err, user){
            if(err || !user){
                var err = new Error('Wrong username or paassword');
                err.status = 401;
                return next(err);
            }
            req.session.userId = user._id;
            res.redirect('/users/profile');
        });
    },

    profile: function(req, res,next){
        if (!req.session.userId) {
            return res.redirect('/users/login');
        }
        renderProfile(req.session.userId, req, res);
    },

    logout: function(req, res, next){
        if(req.session){
            req.session.destroy(function(err){
                if(err){
                    return next(err);
                } else{
                    return res.redirect('/');
                }
            });
        }
    }
};

function renderProfile(userId, req, res) {
    UserModel.findById(userId).exec(function(err, user) {
        if (err || !user) {
            return res.status(404).send("User not found");
        }

        // Statistika
        var stats = {};
        QuestionModel.countDocuments({postedBy: userId}, function(err, qCount) {
            stats.questionCount = qCount;
            CommentModel.countDocuments({postedBy: userId}, function(err, cCount) {
                stats.commentCount = cCount;
                CommentModel.find({postedBy: userId}, function(err, comments) {
                    var totalRating = 0;
                    comments.forEach(function(c) {
                        totalRating += (c.upvotedBy ? c.upvotedBy.length : 0) - (c.downvotedBy ? c.downvotedBy.length : 0);
                    });
                    stats.totalRating = totalRating;

                    res.render('user/profile', {
                        user: user,
                        stats: stats,
                        isMyProfile: (req.session.userId == userId)
                    });
                });
            });
        });
    });
}
