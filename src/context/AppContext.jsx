import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { USERS, DEALS, LEVELS } from '../data/mockData.js';

const AppContext = createContext(null);

const LS_KEY = 'pinky_state_v1';

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.users) || !Array.isArray(data.deals)) return null;
    return data;
  } catch {
    return null;
  }
}

function defaultState() {
  return {
    users: USERS,
    deals: DEALS,
    currentUserId: null,
  };
}

function levelForPoints(points) {
  let current = LEVELS[0];
  for (const lv of LEVELS) {
    if (points >= lv.min) current = lv;
  }
  return current;
}

export function AppProvider({ children }) {
  const [state, setState] = useState(() => loadState() || defaultState());
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = useCallback((text, kind = 'info') => {
    const id = Date.now();
    setToast({ id, text, kind });
    setTimeout(() => {
      setToast((t) => (t && t.id === id ? null : t));
    }, 3000);
  }, []);

  const updateUser = useCallback((id, patch) => {
    setState((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === id ? { ...u, ...(typeof patch === 'function' ? patch(u) : patch) } : u)),
    }));
  }, []);

  const updateDeal = useCallback((id, patch) => {
    setState((s) => ({
      ...s,
      deals: s.deals.map((d) => (d.id === id ? { ...d, ...(typeof patch === 'function' ? patch(d) : patch) } : d)),
    }));
  }, []);

  const login = useCallback((userId) => {
    setState((s) => ({ ...s, currentUserId: userId }));
  }, []);

  const logout = useCallback(() => {
    setState((s) => ({ ...s, currentUserId: null }));
  }, []);

  const resetDemo = useCallback(() => {
    setState(defaultState());
    showToast('🔄 Демо-данные сброшены');
  }, [showToast]);

  const sendFriendRequest = useCallback(
    (toId) => {
      setState((s) => {
        const me = s.currentUserId;
        if (!me || me === toId) return s;
        const meUser = s.users.find((u) => u.id === me);
        const toUser = s.users.find((u) => u.id === toId);
        if (!meUser || !toUser) return s;
        if (meUser.friendIds.includes(toId)) return s;
        if (meUser.pendingOutgoing.includes(toId)) return s;
        return {
          ...s,
          users: s.users.map((u) => {
            if (u.id === me) return { ...u, pendingOutgoing: [...u.pendingOutgoing, toId] };
            if (u.id === toId) return { ...u, pendingIncoming: [...u.pendingIncoming, me] };
            return u;
          }),
        };
      });
      showToast('🤙 Заявка отправлена!');
    },
    [showToast],
  );

  const acceptFriendRequest = useCallback(
    (fromId) => {
      setState((s) => {
        const me = s.currentUserId;
        if (!me) return s;
        return {
          ...s,
          users: s.users.map((u) => {
            if (u.id === me) {
              return {
                ...u,
                pendingIncoming: u.pendingIncoming.filter((x) => x !== fromId),
                friendIds: u.friendIds.includes(fromId) ? u.friendIds : [...u.friendIds, fromId],
              };
            }
            if (u.id === fromId) {
              return {
                ...u,
                pendingOutgoing: u.pendingOutgoing.filter((x) => x !== me),
                friendIds: u.friendIds.includes(me) ? u.friendIds : [...u.friendIds, me],
              };
            }
            return u;
          }),
        };
      });
      showToast('✅ Заявка принята');
    },
    [showToast],
  );

  const rejectFriendRequest = useCallback(
    (fromId) => {
      setState((s) => {
        const me = s.currentUserId;
        if (!me) return s;
        return {
          ...s,
          users: s.users.map((u) => {
            if (u.id === me) return { ...u, pendingIncoming: u.pendingIncoming.filter((x) => x !== fromId) };
            if (u.id === fromId) return { ...u, pendingOutgoing: u.pendingOutgoing.filter((x) => x !== me) };
            return u;
          }),
        };
      });
      showToast('❌ Заявка отклонена');
    },
    [showToast],
  );

  const cancelOutgoingRequest = useCallback(
    (toId) => {
      setState((s) => {
        const me = s.currentUserId;
        if (!me) return s;
        return {
          ...s,
          users: s.users.map((u) => {
            if (u.id === me) return { ...u, pendingOutgoing: u.pendingOutgoing.filter((x) => x !== toId) };
            if (u.id === toId) return { ...u, pendingIncoming: u.pendingIncoming.filter((x) => x !== me) };
            return u;
          }),
        };
      });
      showToast('Отменено');
    },
    [showToast],
  );

  const createDeal = useCallback(
    (dealData) => {
      const newDeal = {
        id: 'd' + Date.now(),
        fromId: state.currentUserId,
        toId: dealData.toId,
        title: dealData.title,
        description: dealData.description || '',
        type: dealData.type,
        reward: dealData.reward,
        rewardType: dealData.rewardType,
        points: dealData.points,
        deadline: dealData.deadline,
        status: 'pending',
        proof: null,
        createdAt: new Date().toISOString().slice(0, 10),
        comments: [],
      };
      setState((s) => ({ ...s, deals: [newDeal, ...s.deals] }));
      showToast('🤙 Условие отправлено!');
      return newDeal;
    },
    [state.currentUserId, showToast],
  );

  const acceptDeal = useCallback(
    (dealId) => {
      updateDeal(dealId, { status: 'active' });
      showToast('✅ Условие принято — погнали!');
    },
    [updateDeal, showToast],
  );

  const rejectDeal = useCallback(
    (dealId) => {
      updateDeal(dealId, { status: 'rejected' });
      showToast('🚫 Условие отклонено');
    },
    [updateDeal, showToast],
  );

  const submitProof = useCallback(
    (dealId, proofText) => {
      updateDeal(dealId, { status: 'review', proof: proofText || 'Отправлено на проверку' });
      showToast('🔍 Отправлено на проверку');
    },
    [updateDeal, showToast],
  );

  const confirmDeal = useCallback(
    (dealId) => {
      setState((s) => {
        const deal = s.deals.find((d) => d.id === dealId);
        if (!deal) return s;
        const updatedDeals = s.deals.map((d) => (d.id === dealId ? { ...d, status: 'done' } : d));
        const updatedUsers = s.users.map((u) => {
          if (u.id !== deal.toId) return u;
          const newPoints = u.points + (deal.points || 0);
          const lv = levelForPoints(newPoints);
          return { ...u, points: newPoints, level: lv.name };
        });
        return { ...s, deals: updatedDeals, users: updatedUsers };
      });
      const deal = state.deals.find((d) => d.id === dealId);
      const pts = deal?.points || 0;
      showToast(`💎 Подтверждено! +${pts} Pinky Points`);
    },
    [state.deals, showToast],
  );

  const failDeal = useCallback(
    (dealId) => {
      updateDeal(dealId, { status: 'failed' });
      showToast('❌ Условие не выполнено');
    },
    [updateDeal, showToast],
  );

  const addComment = useCallback(
    (dealId, text) => {
      if (!text?.trim()) return;
      const me = state.currentUserId;
      const time = new Date().toISOString().slice(0, 16).replace('T', ' ');
      updateDeal(dealId, (d) => ({ comments: [...(d.comments || []), { userId: me, text, time }] }));
    },
    [state.currentUserId, updateDeal],
  );

  const updateRole = useCallback(
    (role) => {
      const me = state.currentUserId;
      if (!me) return;
      updateUser(me, { role });
      showToast('Роль обновлена');
    },
    [state.currentUserId, updateUser, showToast],
  );

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) || null,
    [state.users, state.currentUserId],
  );

  const getUser = useCallback((id) => state.users.find((u) => u.id === id) || null, [state.users]);

  const value = {
    users: state.users,
    deals: state.deals,
    currentUser,
    getUser,
    login,
    logout,
    resetDemo,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    cancelOutgoingRequest,
    createDeal,
    acceptDeal,
    rejectDeal,
    submitProof,
    confirmDeal,
    failDeal,
    addComment,
    updateRole,
    levelForPoints,
    toast,
    showToast,
    setToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
