import express from 'express';
import * as userController from '../controllers/userController.js';
import * as forumController from '../controllers/forumController.js';
import * as noteController from '../controllers/noteController.js';
import * as tutoringController from '../controllers/tutoringController.js';
import * as notificationController from '../controllers/notificationController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// User routes
router.post('/users/register', userController.register);
router.post('/users/login', userController.login);
router.get('/users/me', auth, userController.getProfile);
router.patch('/users/me', auth, userController.updateProfile);
router.get('/users/leaderboard', userController.getLeaderboard);

// Forum routes
router.post('/forum', auth, forumController.createQuestion);
router.get('/forum', forumController.getQuestions);
router.get('/forum/:id', forumController.getQuestion);
router.post('/forum/:id/answers', auth, forumController.createAnswer);
router.post('/forum/:id/upvote', auth, forumController.upvoteQuestion);
router.post('/forum/answers/:answerId/accept', auth, forumController.acceptAnswer);
router.post('/forum/answers/:answerId/reply', auth, forumController.replyToAnswer);

// Notes routes
router.post('/notes', auth, noteController.uploadNote);
router.get('/notes', noteController.getNotes);
router.get('/notes/:id', noteController.getNote);
router.post('/notes/:id/rate', auth, noteController.rateNote);
router.post('/notes/:id/comment', auth, noteController.addComment);

// Tutoring routes
router.post('/tutoring', auth, tutoringController.createRequest);
router.get('/tutoring', tutoringController.getRequests);
router.post('/tutoring/:id/assign', auth, tutoringController.assignTutor);
router.post('/tutoring/:id/complete', auth, tutoringController.completeSession);
router.post('/tutoring/:id/rate', auth, tutoringController.rateTutor);

// Notification routes
router.get('/notifications', auth, notificationController.getNotifications);
router.patch('/notifications/:id/read', auth, notificationController.markAsRead);

export default router;
