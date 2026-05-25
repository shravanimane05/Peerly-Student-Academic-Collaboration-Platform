import { useState, useCallback } from 'react';

const KEY = 'tutor_acceptances';

const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
  catch { return {}; }
};

const persist = (data) => localStorage.setItem(KEY, JSON.stringify(data));

// shape: { [requestId]: { tutorId, tutorUsername, tutorPicture, acceptedAt } }

export const useTutorRequests = () => {
  const [acceptances, setAcceptances] = useState(load);

  const accept = useCallback((request, tutor) => {
    const next = {
      ...acceptances,
      [request._id]: {
        tutorId: tutor._id,
        tutorUsername: tutor.username,
        tutorPicture: tutor.profilePicture || null,
        acceptedAt: new Date().toISOString(),
      }
    };
    setAcceptances(next);
    persist(next);
  }, [acceptances]);

  const getAcceptance = useCallback((requestId) =>
    acceptances[requestId] || null, [acceptances]);

  const isAccepted = useCallback((requestId) =>
    !!acceptances[requestId], [acceptances]);

  const isAcceptedByMe = useCallback((requestId, userId) =>
    acceptances[requestId]?.tutorId === userId, [acceptances]);

  return { accept, getAcceptance, isAccepted, isAcceptedByMe };
};
