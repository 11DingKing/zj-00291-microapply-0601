import { Router } from 'express';
import * as microMajorController from '../controllers/microMajorController';
import * as reviewController from '../controllers/reviewController';
import * as courseController from '../controllers/courseController';

const router = Router();

router.route('/')
  .get(microMajorController.getMicroMajors)
  .post(microMajorController.createMicroMajor);

router.route('/:id')
  .get(microMajorController.getMicroMajor)
  .put(microMajorController.updateMicroMajor);

router.post('/:id/submit-review', microMajorController.submitForReview);

router.post('/:id/department-review', reviewController.departmentReview);

router.post('/:id/university-review', reviewController.universityReview);

router.post('/:id/suspend', microMajorController.suspendMicroMajor);

router.post('/:id/enroll', microMajorController.updateEnrollment);

router.post('/:id/start-new-cohort', microMajorController.startNewCohort);

router.route('/:id/courses')
  .post(courseController.addCourse);

router.route('/:id/courses/:courseCode')
  .put(courseController.updateCourse)
  .delete(courseController.removeCourse);

router.get('/:id/revisions', courseController.getRevisionHistory);

export default router;
