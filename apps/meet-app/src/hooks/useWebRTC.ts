import { useEffect, useCallback } from 'react';
import { useMeetStore } from '../store/meetingStore';

export const useWebRTC = (meetingId: string | null) => {
  const { addParticipant, removeParticipant } = useMeetStore();

  const handleSignalingMessage = useCallback((message: any) => {
    console.log('Signaling message received:', message);
    // Logic for ICE candidates, SDP offers/answers
  }, []);

  useEffect(() => {
    if (!meetingId) return;

    console.log(`Connecting to signaling server for meeting: ${meetingId}`);
    
    // Simulate other participants joining for demo
    const timeout = setTimeout(() => {
      addParticipant({
        id: 'user-1',
        name: 'Sarah Chen',
        isMuted: false,
        isVideoOff: false,
        isSharingScreen: false
      });
    }, 2000);

    const timeout2 = setTimeout(() => {
      addParticipant({
        id: 'user-2',
        name: 'James Wilson',
        isMuted: true,
        isVideoOff: false,
        isSharingScreen: false
      });
    }, 4000);

    return () => {
      clearTimeout(timeout);
      clearTimeout(timeout2);
    };
  }, [meetingId, addParticipant]);

  return {
    handleSignalingMessage
  };
};
