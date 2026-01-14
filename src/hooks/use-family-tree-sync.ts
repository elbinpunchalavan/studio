
'use client';

import { useEffect, useState } from 'react';
import { useFamilyTreeStore } from './use-family-tree-store';
import { useAuth, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, onSnapshot, doc, getDocs } from 'firebase/firestore';
import type { Person, Relationship } from '@/lib/types';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';

export function useFamilyTreeSync(userId: string | undefined) {
  const firestore = useFirestore();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  
  const { 
    setInitialData, 
    handlePersonAdded,
    handlePersonUpdated,
    handlePersonDeleted,
    handleRelationshipAdded,
    handleRelationshipDeleted,
    setUserId
  } = useFamilyTreeStore();

  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);

  useEffect(() => {
    setUserId(userId || null);
  }, [userId, setUserId]);

  const individualsColRef = useMemoFirebase(
    () => (userId ? collection(firestore, `users/${userId}/individuals`) : null),
    [firestore, userId]
  );
  
  const relationshipsColRef = useMemoFirebase(
    () => (userId ? collection(firestore, `users/${userId}/relationships`) : null),
    [firestore, userId]
  );

  useEffect(() => {
    if (!userId || !individualsColRef || !relationshipsColRef) {
      setDataLoaded(true); // No user, so no data to load
      return;
    };

    let initialLoadComplete = false;

    const loadInitialData = async () => {
      const [peopleSnapshot, relationshipsSnapshot] = await Promise.all([
        getDocs(individualsColRef),
        getDocs(relationshipsColRef)
      ]);
      
      const people = peopleSnapshot.docs.map(doc => ({ ...doc.data() as Person, id: doc.id }));
      const relationships = relationshipsSnapshot.docs.map(doc => ({ ...doc.data() as Relationship, id: doc.id }));
      
      setInitialData({ people, relationships });
      setDataLoaded(true);
      initialLoadComplete = true;
    };

    loadInitialData();

    const unsubPeople = onSnapshot(individualsColRef, (snapshot) => {
      if (!initialLoadComplete) return;
      snapshot.docChanges().forEach((change) => {
        const person = { ...change.doc.data() as Person, id: change.doc.id };
        if (change.type === 'added') {
          handlePersonAdded(person);
        }
        if (change.type === 'modified') {
          handlePersonUpdated(person);
        }
        if (change.type === 'removed') {
          handlePersonDeleted(person.id);
        }
      });
    });

    const unsubRelationships = onSnapshot(relationshipsColRef, (snapshot) => {
      if (!initialLoadComplete) return;
      snapshot.docChanges().forEach((change) => {
        const relationship = { ...change.doc.data() as Relationship, id: change.doc.id };
        if (change.type === 'added') {
          handleRelationshipAdded(relationship);
        }
        if (change.type === 'modified') {
          // This would require more complex logic if relationships are editable
        }
        if (change.type === 'removed') {
          handleRelationshipDeleted(relationship.id);
        }
      });
    });

    return () => {
      unsubPeople();
      unsubRelationships();
    };
  }, [userId, individualsColRef, relationshipsColRef, setInitialData, handlePersonAdded, handlePersonUpdated, handlePersonDeleted, handleRelationshipAdded, handleRelationshipDeleted]);

  return { dataLoaded };
}
