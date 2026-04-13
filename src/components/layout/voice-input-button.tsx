
'use client';

import { useState, useRef } from 'react';
import { Mic, StopCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { voiceToTextExpenseEntry, type VoiceToTextExpenseEntryOutput } from '@/ai/flows/voice-to-text-expense-entry';

type VoiceInputButtonProps = {
  onData: (data: VoiceToTextExpenseEntryOutput) => void;
};

export default function VoiceInputButton({ onData }: VoiceInputButtonProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = handleStopRecording;
      mediaRecorderRef.current.start();
      setIsRecording(true);
      toast({
        title: 'Recording started',
        description: 'Speak your expense details now.',
      });
    } catch (err) {
      console.error('Error accessing microphone:', err);
      toast({
        variant: 'destructive',
        title: 'Microphone access denied',
        description: 'Please allow microphone access in your browser settings.',
      });
    }
  };

  const handleStopRecording = async () => {
    if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
        // Stop all tracks to turn off the microphone indicator
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    setIsRecording(false);
    setIsProcessing(true);
    toast({
      title: 'Processing audio',
      description: 'Please wait...',
    });

    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
    audioChunksRef.current = [];

    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      const base64Audio = reader.result as string;
      try {
        const result = await voiceToTextExpenseEntry({ voiceDataUri: base64Audio });
        onData(result);
      } catch (error) {
        console.error('Error processing voice input:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to process audio. Please try again.',
        });
      } finally {
        setIsProcessing(false);
      }
    };
  };

  const toggleRecording = () => {
    if (isRecording) {
      handleStopRecording();
    } else {
      handleStartRecording();
    }
  };

  const isDisabled = isProcessing;
  const buttonText = isRecording ? 'Stop' : 'Voice Input';
  const Icon = isRecording ? StopCircle : Mic;

  return (
    <Button type="button" variant="outline" onClick={toggleRecording} disabled={isDisabled} className="w-full sm:w-auto">
      {isProcessing ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Icon className="mr-2 h-4 w-4" />
      )}
      {isProcessing ? 'Processing...' : buttonText}
    </Button>
  );
}
