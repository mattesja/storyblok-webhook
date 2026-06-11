import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 4000;
const SECRET = process.env.STORYBLOK_WEBHOOK_SECRET;

if (!SECRET) {
  console.error('ERROR: STORYBLOK_WEBHOOK_SECRET is missing in .env file.');
  process.exit(1);
}

// Read raw body into a buffer for secure crypto validation
app.use(express.raw({ type: 'application/json' }));

app.post('/webhook', (req, res) => {
  const signature = req.headers['webhook-signature'];

  if (!signature) {
    console.warn('Unauthorized: Missing webhook-signature header.');
    return res.status(401).send('Missing signature.');
  }

  try {
    // Generate validation hash from the raw buffer payload
    const expectedSignature = createHmac('sha1', SECRET)
      .update(req.body)
      .digest('hex');

    // Use timingSafeEqual to protect against timing analysis attacks
    const isVerified = timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );

    if (!isVerified) {
      console.warn('Unauthorized: Signature mismatch.');
      return res.status(401).send('Invalid signature.');
    }

    // Safely parse verified payload data
    const payload = JSON.parse(req.body.toString());
    console.log(`\n🚀 Webhook Verified!`);
    console.log(`Action: ${payload.action}`);
    console.log(`Story ID: ${payload.story_id}`);
    console.log(`Message: ${payload.text}`);

    // Trigger business logic based on action type
    if (payload.action === 'published') {
      console.log('⚡ Triggering on-demand cache revalidation...');
    }

    res.status(200).send('Webhook processed successfully.');
  } catch (error) {
    console.error('Internal Server Error processing webhook:', error);
    res.status(500).send('Error processing request.');
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Webhook endpoint ready at http://localhost:${PORT}/webhook`);
});
