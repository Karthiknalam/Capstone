import React, { useRef, useState, useEffect } from 'react';
import * as faceapi from 'face-api.js';
import { motion } from 'framer-motion';
import { Camera, Smile, ShieldAlert, Loader2 } from 'lucide-react';

export default function EmotionDetector() {
  const videoRef = useRef(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [isInjectingVideo, setIsInjectingVideo] = useState(false);
  const [emotion, setEmotion] = useState(null); // { name, confidence, emoji }
  const [errorInfo, setErrorInfo] = useState('');

  const emotionMap = {
    happy: { emoji: '😊', label: 'Happy' },
    sad: { emoji: '😔', label: 'Sad' },
    angry: { emoji: '😠', label: 'Angry' },
    surprised: { emoji: '😲', label: 'Surprised' },
    neutral: { emoji: '😐', label: 'Neutral' },
    disgusted: { emoji: '🤢', label: 'Disgusted' },
    fearful: { emoji: '😨', label: 'Fearful' }
  };

  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = '/models';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
        ]);
        setModelsLoaded(true);
      } catch (err) {
        console.error("Models failed to load:", err);
        setErrorInfo("Failed to load AI models.");
      }
    };
    loadModels();
  }, []);

  const startVideo = () => {
    setIsInjectingVideo(true);
    setErrorInfo('');
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(err => {
        console.error("Camera error:", err);
        setErrorInfo("Camera access denied or unavailable.");
        setIsInjectingVideo(false);
      });
  };

  const stopVideo = () => {
    setIsInjectingVideo(false);
    setEmotion(null);
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const handleVideoOnPlay = () => {
    setInterval(async () => {
      if (videoRef.current && isInjectingVideo) {
        const detections = await faceapi.detectSingleFace(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions()
        ).withFaceExpressions();

        if (detections) {
          const expressions = detections.expressions;
          // Find the emotion with the highest probability
          const maxEmotion = Object.keys(expressions).reduce((a, b) => 
            expressions[a] > expressions[b] ? a : b
          );

          if (expressions[maxEmotion] > 0.3) {
            setEmotion({
              name: maxEmotion,
              confidence: Math.round(expressions[maxEmotion] * 100),
              emoji: emotionMap[maxEmotion]?.emoji || '🎭',
              label: emotionMap[maxEmotion]?.label || maxEmotion
            });
          }
        } else {
          setEmotion(null);
        }
      }
    }, 500); // Poll every 500ms
  };

  useEffect(() => {
    // Cleanup on unmount
    return () => stopVideo();
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-slate-700/50 shadow-2xl rounded-3xl p-6 backdrop-blur-md max-w-sm mx-auto flex flex-col items-center"
    >
      <div className="flex items-center gap-3 w-full justify-center mb-6 border-b border-slate-700/50 pb-4">
        <div className="p-2 bg-primary/20 rounded-xl">
           <Smile className="text-primary w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Emotion AI</h2>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Live Scanner</p>
        </div>
      </div>

      <div className="relative w-full aspect-video bg-slate-900 rounded-2xl overflow-hidden border border-slate-700/50 shadow-inner flex flex-col items-center justify-center mb-6">
        {errorInfo ? (
           <div className="text-center p-4">
              <ShieldAlert className="w-10 h-10 text-red-500 mx-auto mb-2" />
              <p className="text-red-400 text-sm font-medium">{errorInfo}</p>
           </div>
        ) : !modelsLoaded ? (
           <div className="flex flex-col items-center">
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-2" />
              <p className="text-text-muted text-sm font-medium">Loading ML Models...</p>
           </div>
        ) : !isInjectingVideo ? (
           <motion.button 
             whileHover={{ scale: 1.05 }}
             whileTap={{ scale: 0.95 }}
             onClick={startVideo}
             className="flex flex-col items-center justify-center gap-2 group w-full h-full"
           >
              <div className="w-14 h-14 bg-primary/20 rounded-full flex items-center justify-center group-hover:bg-primary/30 transition-colors shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                 <Camera className="w-7 h-7 text-primary" />
              </div>
              <span className="text-white font-semibold">Enable Camera</span>
           </motion.button>
        ) : (
           <video 
             ref={videoRef} 
             autoPlay 
             muted 
             onPlay={handleVideoOnPlay}
             className="w-full h-full object-cover transform -scale-x-100" // Mirrored feed
           />
        )}

        {isInjectingVideo && (
           <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/60 backdrop-blur-md border border-slate-700 rounded-full px-3 py-1">
             <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
             <span className="text-xs font-bold text-white tracking-widest uppercase">REC</span>
           </div>
        )}
      </div>

      <div className="w-full bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 flex flex-col items-center relative overflow-hidden h-28 justify-center">
         {isInjectingVideo && emotion ? (
           <motion.div 
             key={emotion.name}
             initial={{ opacity: 0, scale: 0.8 }}
             animate={{ opacity: 1, scale: 1 }}
             className="flex items-center gap-4 z-10"
           >
              <span className="text-5xl drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">{emotion.emoji}</span>
              <div className="flex flex-col">
                 <span className="text-xl font-bold text-white">{emotion.label}</span>
                 <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-sm font-semibold text-emerald-400">{emotion.confidence}%</span>
                    <span className="text-xs text-slate-400 uppercase tracking-widest">Confidence</span>
                 </div>
              </div>
           </motion.div>
         ) : isInjectingVideo && !emotion ? (
           <p className="text-slate-400 font-medium z-10 flex items-center gap-2">
             <Camera className="w-4 h-4 animate-pulse" /> Scanning face...
           </p>
         ) : (
           <p className="text-slate-500 font-medium z-10 text-center text-sm px-4">
             Start the camera to detect your emotional state in real-time.
           </p>
         )}

         {/* Backdrop animated glow when emotion detected */}
         {emotion && isInjectingVideo && (
           <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 0.15 }}
             className="absolute inset-0 bg-primary blur-3xl z-0"
           />
         )}
      </div>

      {isInjectingVideo && (
         <button 
           onClick={stopVideo}
           className="mt-4 text-xs font-bold text-slate-400 hover:text-white uppercase tracking-widest transition-colors py-2 px-4 border border-transparent hover:border-slate-700 rounded-full"
         >
           Stop Camera
         </button>
      )}
    </motion.div>
  );
}
