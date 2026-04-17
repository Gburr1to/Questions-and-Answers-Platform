var express = require('express');
var router = express.Router();
var commentController = require('../controllers/commentController.js');

function requiresLogin(req, res, next){
    if(req.session && req.session.userId){
        return next();
    } else{
        var err = new Error("You must be logged in to view this page");
        err.status = 401;
        return next(err);
    }
}

/*
 * POST
 */
router.post('/create', requiresLogin, commentController.create);

router.post('/:id/upvote', requiresLogin, function(req, res) {
    req.body.voteType = 'upvote';
    commentController.vote(req, res);
});

router.post('/:id/downvote', requiresLogin, function(req, res) {
    req.body.voteType = 'downvote';
    commentController.vote(req, res);
});

router.post('/:id/accept', requiresLogin, function(req, res) {
    req.body.isAccepted = true;
    commentController.update(req, res);
});


/*
 * PUT
 */
router.put('/:id', commentController.update);

/*
 * DELETE (uporabljamo POST za obrazce)
 */
router.post('/:id/remove', commentController.remove);

module.exports = router;
