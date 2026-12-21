import { addenda, drawingReview, shortages } from './industry-samples.js';
import { reviewSamples } from './workflow-review-samples.js';
import { realEstateSamples } from './workflow-samples-real-estate.js';
import { logisticsSamples } from './workflow-samples-logistics.js';
import { constructionSamples } from './workflow-samples-construction.js';
import { dealershipSamples } from './workflow-samples-dealership.js';

export const workflowSamples={
  ...reviewSamples,
  ...realEstateSamples,
  ...logisticsSamples,
  ...constructionSamples,
  ...dealershipSamples,
  'cn-addenda': addenda,
  'drawing-review': drawingReview,
  shortages,
};
