var express = require('express');
var router = express.Router();
var questionController = require('../controllers/questionController.js');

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
 * GET
 */
router.get('/', questionController.list);
router.get('/hot', questionController.hot);
router.get('/publish', requiresLogin, questionController.publish);
router.get('/myquestions', requiresLogin, questionController.showPostedBy);
router.get('/:id', questionController.show);


/*
 * POST
 */
router.post('/', questionController.create);
router.post('/:id/remove', questionController.remove);

router.put('/:id', questionController.update);

router.delete('/:id', questionController.remove);

module.exports = router;
