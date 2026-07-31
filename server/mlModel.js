/**
 * TensorFlow.js ML Model
 * Logistic regression trained on mock transaction features.
 * Features: [amount_norm, isInternational, isNewMerchant, isOffHours, merchantRisk, isRoundNumber, isUnknownDevice]
 */
import * as tf from '@tensorflow/tfjs';
import { generateSeedTransactions } from '../src/data/mockTransactions.js';
import { calculateRiskScore } from '../src/engine/fraudDetector.js';

let model = null;

// Feature extraction — must match training order exactly
export function extractFeatures(tx) {
  const hour = new Date(tx.timestamp).getHours();
  return [
    Math.min(tx.amount / 200000, 1),                        // amount normalized 0–1
    tx.merchant.isInternational ? 1 : 0,                   // international
    tx.isNewMerchant ? 1 : 0,                               // new merchant
    (hour >= 22 || hour < 6) ? 1 : 0,                       // off hours
    Math.min(tx.merchant.riskFactor, 1),                    // merchant risk factor
    (tx.amount >= 10000 && tx.amount % 10000 === 0) ? 1 : 0, // round number
    tx.device === 'Unknown' ? 1 : 0,                        // unknown device
  ];
}

export async function trainModel() {
  // Generate synthetic training data
  const seed = generateSeedTransactions(300);
  const processed = [];
  for (const tx of seed) {
    const { riskScore } = calculateRiskScore(tx, processed);
    processed.push({ ...tx, riskScore });
  }

  // Build feature matrix and labels
  const xs = processed.map(tx => extractFeatures(tx));
  const ys = processed.map(tx => [tx.riskScore >= 60 ? 1 : 0]);

  const xTensor = tf.tensor2d(xs);
  const yTensor = tf.tensor2d(ys);

  // Define a 2-layer model
  model = tf.sequential({
    layers: [
      tf.layers.dense({ inputShape: [7], units: 16, activation: 'relu',
        kernelInitializer: 'glorotUniform' }),
      tf.layers.dropout({ rate: 0.2 }),
      tf.layers.dense({ units: 8, activation: 'relu' }),
      tf.layers.dense({ units: 1, activation: 'sigmoid' }),
    ],
  });

  model.compile({
    optimizer: tf.train.adam(0.01),
    loss: 'binaryCrossentropy',
    metrics: ['accuracy'],
  });

  await model.fit(xTensor, yTensor, {
    epochs: 40,
    batchSize: 32,
    shuffle: true,
    verbose: 0,
  });

  tf.dispose([xTensor, yTensor]);
  console.log('📊 Model trained on', processed.length, 'samples');
}

export async function mlScore(tx) {
  if (!model) return { score: 50, confidence: 0 };

  const features = extractFeatures(tx);
  const input = tf.tensor2d([features]);
  const prediction = model.predict(input);
  const prob = (await prediction.data())[0];
  tf.dispose([input, prediction]);

  return {
    score: Math.round(prob * 100),
    confidence: Math.round(Math.abs(prob - 0.5) * 200), // 0–100 distance from decision boundary
  };
}
