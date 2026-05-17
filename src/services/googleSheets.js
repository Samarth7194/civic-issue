import {
  collection, addDoc, getDocs, doc, updateDoc,
  query, where, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const COLLECTION = 'civic_issues';

// ─── Compress image to base64 (max 800px, 70% quality) ───────────────────────
// Stores photo directly in Firestore — no Firebase Storage needed (free tier)
function compressImage(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const MAX = 800;
      let { width, height } = img;
      if (width > MAX || height > MAX) {
        if (width > height) { height = Math.round((height * MAX) / width); width = MAX; }
        else { width = Math.round((width * MAX) / height); height = MAX; }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = () => resolve(dataUrl); // fallback: use original
    img.src = dataUrl;
  });
}

// ─── Connection check ────────────────────────────────────────────────────────
export async function checkConnection() {
  try {
    await getDocs(collection(db, COLLECTION));
    return true;
  } catch {
    return false;
  }
}

// ─── Generate Reference ID ───────────────────────────────────────────────────
async function getNextReferenceId() {
  const snap = await getDocs(collection(db, COLLECTION));
  const num = snap.size + 1;
  return '#PCMC' + String(num).padStart(3, '0');
}

// ─── Submit a new issue ──────────────────────────────────────────────────────
export async function submitIssue(issue) {
  // Compress photo and store as base64 in Firestore (no Storage plan needed)
  let photo = '';
  if (issue.photo && issue.photo.startsWith('data:')) {
    photo = await compressImage(issue.photo);
  }

  const referenceId = await getNextReferenceId();

  const docRef = await addDoc(collection(db, COLLECTION), {
    photo,
    issueType:   issue.issueType,
    location:    issue.location,
    description: issue.description,
    status:      'Pending',
    submittedBy: issue.submittedBy,
    userPhone:   issue.userPhone,
    referenceId,
    timestamp:   issue.timestamp,
    createdAt:   serverTimestamp(),
  });

  return { success: true, referenceId, docId: docRef.id };
}

// ─── Map a Firestore doc to issue object ─────────────────────────────────────
function docToIssue(d) {
  return {
    id:          d.id,
    photo:       d.data().photo       || '',
    issueType:   d.data().issueType   || '',
    location:    d.data().location    || '',
    description: d.data().description || '',
    status:      d.data().status      || 'Pending',
    submittedBy: d.data().submittedBy || '',
    timestamp:   d.data().timestamp   || '',
    userPhone:   d.data().userPhone   || '',
    referenceId: d.data().referenceId || '',
    createdAt:   d.data().createdAt?.toMillis?.() || 0,
  };
}

// ─── Fetch all issues (Admin) ────────────────────────────────────────────────
export async function fetchAllIssues() {
  const snap = await getDocs(collection(db, COLLECTION));
  return snap.docs
    .map(docToIssue)
    .sort((a, b) => b.createdAt - a.createdAt);
}

// ─── Fetch issues by phone (Resident) ───────────────────────────────────────
export async function fetchIssuesByPhone(phone) {
  const snap = await getDocs(
    query(collection(db, COLLECTION), where('userPhone', '==', phone))
  );
  return snap.docs
    .map(docToIssue)
    .sort((a, b) => b.createdAt - a.createdAt);
}

// ─── Update issue status (Admin) ─────────────────────────────────────────────
export async function updateIssueStatus(docId, newStatus) {
  await updateDoc(doc(db, COLLECTION, docId), { status: newStatus });
  return { success: true };
}
