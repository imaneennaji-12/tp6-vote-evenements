<template>
  <div class="page">
    <header>
      <h1>Événements</h1>
      <div>
        <span class="user">{{ email }}</span>
        <button @click="logout">Se déconnecter</button>
      </div>
    </header>

    <p v-if="message" class="message">{{ message }}</p>
    <p v-if="loading">Chargement...</p>
    <p v-else-if="events.length === 0">Aucun événement pour le moment.</p>

    <div class="grid">
      <EventCard
        v-for="event in events"
        :key="event.id"
        :event="event"
        :userVote="myVotes[event.id] || null"
        @vote="(choix) => voter(event.id, choix)"
      />
    </div>
  </div>
</template>

<script>
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  where,
  doc,
  runTransaction,
  increment,
  serverTimestamp,
} from "firebase/firestore";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import EventCard from "../components/EventCard.vue";

export default {
  components: { EventCard },
  data() {
    return {
      events: [],
      myVotes: {}, // { eventId: 'yes' | 'no' }
      loading: true,
      message: "",
      unsubEvents: null,
      unsubVotes: null,
    };
  },
  computed: {
    email() {
      return auth.currentUser?.email;
    },
  },
  mounted() {
    // 1. Écoute les événements en temps réel
    const q = query(collection(db, "events"), orderBy("date"));
    this.unsubEvents = onSnapshot(q, (snapshot) => {
      this.events = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      this.loading = false;
    });

    // 2. Écoute les votes de l'utilisateur connecté
    const qVotes = query(
      collection(db, "votes"),
      where("userId", "==", auth.currentUser.uid),
    );
    this.unsubVotes = onSnapshot(qVotes, (snapshot) => {
      const votes = {};
      snapshot.docs.forEach((d) => {
        votes[d.data().eventId] = d.data().vote;
      });
      this.myVotes = votes;
    });
  },
  beforeUnmount() {
    if (this.unsubEvents) this.unsubEvents();
    if (this.unsubVotes) this.unsubVotes();
  },
  methods: {
    async voter(eventId, choix) {
      this.message = "";
      const userId = auth.currentUser.uid;
      const voteRef = doc(db, "votes", `${eventId}_${userId}`);
      const eventRef = doc(db, "events", eventId);

      try {
        await runTransaction(db, async (transaction) => {
          // Lecture d'abord : le vote existe-t-il déjà ?
          const voteSnap = await transaction.get(voteRef);
          if (voteSnap.exists()) {
            throw new Error("DEJA_VOTE");
          }

          // Écritures : enregistrer le vote + incrémenter le compteur
          transaction.set(voteRef, {
            eventId,
            userId,
            vote: choix,
            createdAt: serverTimestamp(),
          });
          transaction.update(eventRef, {
            [choix === "yes" ? "yesVotes" : "noVotes"]: increment(1),
          });
        });
      } catch (e) {
        this.message =
          e.message === "DEJA_VOTE"
            ? "Tu as déjà voté pour cet événement."
            : "Erreur lors du vote : " + e.message;
      }
    },
    async logout() {
      await signOut(auth);
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
.page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 20px;
}
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.user {
  margin-right: 10px;
  color: #555;
}
.message {
  color: #c62828;
  font-weight: bold;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-top: 20px;
}
header button {
  padding: 8px 12px;
  cursor: pointer;
}
</style>
