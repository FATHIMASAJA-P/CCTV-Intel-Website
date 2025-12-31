import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kvStore from './kv_store.tsx';

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger(console.log));

// Create Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// Initialize storage bucket
async function initStorage() {
  const bucketName = 'make-e302844a-videos';
  const { data: buckets } = await supabase.storage.listBuckets();
  const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
  
  if (!bucketExists) {
    await supabase.storage.createBucket(bucketName, {
      public: false,
      fileSizeLimit: 524288000, // 500MB
    });
    console.log('Created storage bucket:', bucketName);
  }
}

// Initialize on startup
initStorage().catch(console.error);

// Health check
app.get('/make-server-e302844a/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Upload video
app.post('/make-server-e302844a/upload-video', async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('video') as File;
    const userId = formData.get('userId') as string || 'anonymous';
    
    if (!file) {
      return c.json({ error: 'No video file provided' }, 400);
    }

    // Generate unique filename
    const timestamp = Date.now();
    const extension = file.name.split('.').pop();
    const fileName = `${userId}/${timestamp}.${extension}`;

    // Upload to Supabase Storage
    const arrayBuffer = await file.arrayBuffer();
    const { data, error } = await supabase.storage
      .from('make-e302844a-videos')
      .upload(fileName, arrayBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error('Storage upload error:', error);
      return c.json({ error: 'Failed to upload video: ' + error.message }, 500);
    }

    // Store video metadata in KV store
    const videoId = `video_${timestamp}`;
    await kvStore.set(videoId, {
      id: videoId,
      fileName: file.name,
      storagePath: data.path,
      userId,
      uploadedAt: new Date().toISOString(),
      size: file.size,
      type: file.type,
    });

    console.log('Video uploaded successfully:', videoId);
    return c.json({ 
      success: true, 
      videoId,
      fileName: file.name,
    });
  } catch (error) {
    console.error('Error uploading video:', error);
    return c.json({ error: 'Server error while uploading video: ' + error.message }, 500);
  }
});

// Analyze video with prompt
app.post('/make-server-e302844a/analyze-video', async (c) => {
  try {
    const { videoId, prompt } = await c.req.json();

    if (!videoId || !prompt) {
      return c.json({ error: 'Missing videoId or prompt' }, 400);
    }

    // Get video metadata
    const videoData = await kvStore.get(videoId);
    if (!videoData) {
      return c.json({ error: 'Video not found' }, 404);
    }

    console.log(`Analyzing video ${videoId} with prompt: "${prompt}"`);

    // Simulate AI processing (In production, this would call actual ML model)
    const detections = await simulateObjectDetection(prompt, videoId);

    // Store analysis results
    const analysisId = `analysis_${Date.now()}`;
    await kvStore.set(analysisId, {
      id: analysisId,
      videoId,
      prompt,
      detections,
      analyzedAt: new Date().toISOString(),
      confidence: detections.reduce((acc, d) => acc + d.confidence, 0) / detections.length,
    });

    console.log(`Analysis complete: ${analysisId} with ${detections.length} detections`);
    
    return c.json({
      success: true,
      analysisId,
      detections,
    });
  } catch (error) {
    console.error('Error analyzing video:', error);
    return c.json({ error: 'Server error while analyzing video: ' + error.message }, 500);
  }
});

// Get analysis results
app.get('/make-server-e302844a/analysis/:analysisId', async (c) => {
  try {
    const analysisId = c.req.param('analysisId');
    
    const analysis = await kvStore.get(analysisId);
    if (!analysis) {
      return c.json({ error: 'Analysis not found' }, 404);
    }

    return c.json(analysis);
  } catch (error) {
    console.error('Error fetching analysis:', error);
    return c.json({ error: 'Server error while fetching analysis: ' + error.message }, 500);
  }
});

// Get user's analysis history
app.get('/make-server-e302844a/history/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');
    
    // Get all analyses
    const allAnalyses = await kvStore.getByPrefix('analysis_');
    
    // Get all videos for this user
    const userVideos = await kvStore.getByPrefix('video_');
    const userVideoIds = userVideos
      .filter(v => v.userId === userId)
      .map(v => v.id);
    
    // Filter analyses for user's videos
    const userAnalyses = allAnalyses
      .filter(a => userVideoIds.includes(a.videoId))
      .sort((a, b) => new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime());

    return c.json({ 
      success: true,
      analyses: userAnalyses 
    });
  } catch (error) {
    console.error('Error fetching history:', error);
    return c.json({ error: 'Server error while fetching history: ' + error.message }, 500);
  }
});

// Get signed URL for video
app.get('/make-server-e302844a/video-url/:videoId', async (c) => {
  try {
    const videoId = c.req.param('videoId');
    
    const videoData = await kvStore.get(videoId);
    if (!videoData) {
      return c.json({ error: 'Video not found' }, 404);
    }

    // Generate signed URL (valid for 1 hour)
    const { data, error } = await supabase.storage
      .from('make-e302844a-videos')
      .createSignedUrl(videoData.storagePath, 3600);

    if (error) {
      console.error('Error creating signed URL:', error);
      return c.json({ error: 'Failed to generate video URL: ' + error.message }, 500);
    }

    return c.json({ 
      success: true,
      url: data.signedUrl,
      fileName: videoData.fileName,
    });
  } catch (error) {
    console.error('Error getting video URL:', error);
    return c.json({ error: 'Server error while getting video URL: ' + error.message }, 500);
  }
});

// Delete analysis and video
app.delete('/make-server-e302844a/analysis/:analysisId', async (c) => {
  try {
    const analysisId = c.req.param('analysisId');
    
    const analysis = await kvStore.get(analysisId);
    if (!analysis) {
      return c.json({ error: 'Analysis not found' }, 404);
    }

    // Delete analysis
    await kvStore.del(analysisId);

    console.log(`Deleted analysis: ${analysisId}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting analysis:', error);
    return c.json({ error: 'Server error while deleting analysis: ' + error.message }, 500);
  }
});

// Simulate object detection (Replace with actual ML model in production)
async function simulateObjectDetection(prompt: string, videoId: string) {
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 2000));

  const promptLower = prompt.toLowerCase();
  
  // Determine object types based on prompt
  let objectTypes: string[] = [];
  if (promptLower.includes('person') || promptLower.includes('people')) {
    objectTypes = ['person', 'person walking', 'person standing', 'person running'];
  } else if (promptLower.includes('vehicle') || promptLower.includes('car') || promptLower.includes('truck')) {
    objectTypes = ['car', 'truck', 'van', 'vehicle', 'SUV'];
  } else if (promptLower.includes('package') || promptLower.includes('box') || promptLower.includes('delivery')) {
    objectTypes = ['package', 'box', 'delivery', 'parcel'];
  } else if (promptLower.includes('bike') || promptLower.includes('bicycle')) {
    objectTypes = ['bicycle', 'bike', 'cyclist'];
  } else if (promptLower.includes('animal') || promptLower.includes('dog') || promptLower.includes('cat')) {
    objectTypes = ['dog', 'cat', 'animal'];
  } else {
    objectTypes = [prompt, `${prompt} detected`, `${prompt} in frame`];
  }

  // Generate random detections
  const numDetections = Math.floor(Math.random() * 8) + 5; // 5-12 detections
  const detections = [];

  for (let i = 0; i < numDetections; i++) {
    const timestamp = Math.random() * 120; // 0-120 seconds
    const object = objectTypes[Math.floor(Math.random() * objectTypes.length)];
    const confidence = 0.75 + Math.random() * 0.24; // 0.75-0.99

    detections.push({
      id: `detection_${videoId}_${i}`,
      timestamp: parseFloat(timestamp.toFixed(2)),
      object,
      confidence: parseFloat(confidence.toFixed(3)),
      boundingBox: {
        x: Math.floor(Math.random() * 800),
        y: Math.floor(Math.random() * 600),
        width: Math.floor(Math.random() * 200) + 50,
        height: Math.floor(Math.random() * 200) + 50,
      },
    });
  }

  // Sort by timestamp
  return detections.sort((a, b) => a.timestamp - b.timestamp);
}

Deno.serve(app.fetch);
