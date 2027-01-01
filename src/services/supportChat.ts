import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { SupportMessage, SupportThread } from '../types';
import { isOwnerAdmin } from './leaderboard';

const SUPPORT_THREADS_COLLECTION = 'supportThreads';
const MESSAGES_SUBCOLLECTION = 'messages';

function toEpochMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

function mapThread(id: string, data: Record<string, unknown>): SupportThread {
  return {
    uid: String(data.uid ?? id),
    playerName: String(data.playerName ?? 'Игрок'),
    email: String(data.email ?? ''),
    lastMessage: String(data.lastMessage ?? ''),
    lastSenderRole: data.lastSenderRole === 'admin' ? 'admin' : 'player',
    unreadByAdmin: data.unreadByAdmin === true,
    unreadByPlayer: data.unreadByPlayer === true,
    updatedAt: toEpochMs(data.updatedAt),
    createdAt: toEpochMs(data.createdAt),
  };
}

function mapMessage(id: string, data: Record<string, unknown>): SupportMessage {
  return {
    id: String(data.id ?? id),
    senderRole: data.senderRole === 'admin' ? 'admin' : 'player',
    senderUid: String(data.senderUid ?? ''),
    senderName: String(data.senderName ?? 'Игрок'),
    text: String(data.text ?? ''),
    attachmentUrl: typeof data.attachmentUrl === 'string' ? data.attachmentUrl : undefined,
    createdAt: toEpochMs(data.createdAt),
  };
}

export function subscribePlayerSupportThread(
  uid: string,
  onThread: (thread: SupportThread | null) => void,
  onMessages: (messages: SupportMessage[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const threadRef = doc(db, SUPPORT_THREADS_COLLECTION, uid);
  const msgsQuery = query(
    collection(db, SUPPORT_THREADS_COLLECTION, uid, MESSAGES_SUBCOLLECTION),
    orderBy('createdAt', 'asc'),
    limit(100)
  );

  const unsubThread = onSnapshot(
    threadRef,
    (snap) => {
      onThread(snap.exists() ? mapThread(snap.id, snap.data() as Record<string, unknown>) : null);
    },
    (err) => {
      onError?.(err);
    }
  );

  const unsubMsgs = onSnapshot(
    msgsQuery,
    (snap) => {
      onMessages(snap.docs.map((d) => mapMessage(d.id, d.data() as Record<string, unknown>)));
    },
    (err) => {
      onError?.(err);
    }
  );

  return () => {
    unsubThread();
    unsubMsgs();
  };
}

export function subscribeAllSupportThreads(
  onThreads: (threads: SupportThread[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const user = auth.currentUser;
  if (!user || !isOwnerAdmin(user.email)) {
    onThreads([]);
    return () => {};
  }

  const q = query(
    collection(db, SUPPORT_THREADS_COLLECTION),
    orderBy('updatedAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snap) => {
      onThreads(snap.docs.map((d) => mapThread(d.id, d.data() as Record<string, unknown>)));
    },
    (err) => {
      onError?.(err);
    }
  );
}

export function subscribeThreadMessages(
  targetUid: string,
  onMessages: (messages: SupportMessage[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const msgsQuery = query(
    collection(db, SUPPORT_THREADS_COLLECTION, targetUid, MESSAGES_SUBCOLLECTION),
    orderBy('createdAt', 'asc'),
    limit(100)
  );

  return onSnapshot(
    msgsQuery,
    (snap) => {
      onMessages(snap.docs.map((d) => mapMessage(d.id, d.data() as Record<string, unknown>)));
    },
    (err) => {
      onError?.(err);
    }
  );
}

export async function sendPlayerSupportMessage(params: {
  playerName: string;
  text: string;
  attachmentUrl?: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('AUTH_REQUIRED');

  const trimmedText = params.text.trim().slice(0, 1000);
  if (!trimmedText && !params.attachmentUrl) throw new Error('EMPTY_MESSAGE');

  const uid = user.uid;
  const safeName = (params.playerName.trim() || user.displayName || 'Игрок').slice(0, 32);
  const safeEmail = (user.email ?? 'player@local').slice(0, 128);
  const preview = trimmedText ? trimmedText.slice(0, 200) : '[Изображение]';
  const threadRef = doc(db, SUPPORT_THREADS_COLLECTION, uid);
  const msgId = `m_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const msgRef = doc(db, SUPPORT_THREADS_COLLECTION, uid, MESSAGES_SUBCOLLECTION, msgId);

  try {
    const existing = await getDoc(threadRef);
    if (!existing.exists()) {
      await setDoc(threadRef, {
        uid,
        playerName: safeName,
        email: safeEmail,
        lastMessage: preview,
        lastSenderRole: 'player',
        unreadByAdmin: true,
        unreadByPlayer: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(threadRef, {
        playerName: safeName,
        email: safeEmail,
        lastMessage: preview,
        lastSenderRole: 'player',
        unreadByAdmin: true,
        unreadByPlayer: false,
        updatedAt: serverTimestamp(),
      });
    }

    await setDoc(msgRef, {
      id: msgId,
      senderRole: 'player',
      senderUid: uid,
      senderName: safeName,
      text: trimmedText || '[Изображение]',
      ...(params.attachmentUrl ? { attachmentUrl: params.attachmentUrl } : {}),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${SUPPORT_THREADS_COLLECTION}/${uid}`);
  }
}

export async function sendAdminSupportReply(params: {
  targetUid: string;
  text: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isOwnerAdmin(user.email)) {
    throw new Error('ADMIN_REQUIRED');
  }

  const trimmedText = params.text.trim().slice(0, 1000);
  if (!trimmedText) throw new Error('EMPTY_MESSAGE');

  const threadRef = doc(db, SUPPORT_THREADS_COLLECTION, params.targetUid);
  const msgId = `m_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const msgRef = doc(db, SUPPORT_THREADS_COLLECTION, params.targetUid, MESSAGES_SUBCOLLECTION, msgId);

  try {
    await updateDoc(threadRef, {
      lastMessage: trimmedText.slice(0, 200),
      lastSenderRole: 'admin',
      unreadByAdmin: false,
      unreadByPlayer: true,
      updatedAt: serverTimestamp(),
    });

    await setDoc(msgRef, {
      id: msgId,
      senderRole: 'admin',
      senderUid: user.uid,
      senderName: 'Разработчик',
      text: trimmedText,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${SUPPORT_THREADS_COLLECTION}/${params.targetUid}`);
  }
}

export async function markSupportThreadRead(targetUid: string, readerRole: 'admin' | 'player'): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  if (readerRole === 'admin' && !isOwnerAdmin(user.email)) return;
  if (readerRole === 'player' && user.uid !== targetUid) return;

  const threadRef = doc(db, SUPPORT_THREADS_COLLECTION, targetUid);
  try {
    await updateDoc(
      threadRef,
      readerRole === 'admin'
        ? { unreadByAdmin: false, updatedAt: serverTimestamp() }
        : { unreadByPlayer: false, updatedAt: serverTimestamp() }
    );
  } catch {
    // Ignore read-receipt failure
  }
}
