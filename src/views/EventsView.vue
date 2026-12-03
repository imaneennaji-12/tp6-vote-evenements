<template>
  <div>
    <!-- Barre de navigation -->
    <nav class="navbar">
      <div class="brand">🗳️ Campus Votes</div>
      <div class="user-zone">
        <span class="user">👤 {{ email }}</span>
        <button class="logout" @click="logout">Se déconnecter</button>
      </div>
    </nav>

    <!-- Bandeau -->
    <section class="hero">
      <h1>Événements à venir</h1>
      <p>Vote Yes ou No : un seul vote par événement.</p>
    </section>

    <main class="page">
      <p v-if="message" class="message">⚠️ {{ message }}</p>
      <p v-if="loading" class="info">Chargement...</p>
      <p v-else-if="events.length === 0" class="info">
        Aucun événement pour le moment.
      </p>

      <div class="grid">
        <EventCard
          v-for="event in events"
          :key="event.id"
          :event="event"
          :userVote="myVotes[event.id] || null"
          @vote="(choix) => voter(event.id, choix)"
        />
      </div>
    </main>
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
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 14px 28px;
  background: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
  position: sticky;
  top: 0;
  z-index: 10;
}
.brand {
  font-size: 20px;
  font-weight: 700;
  color: #4f46e5;
}
.user-zone {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.user {
  color: #6b7280;
  font-size: 14px;
}
.logout {
  padding: 8px 14px;
  border: 1.5px solid #4f46e5;
  background: white;
  color: #4f46e5;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.logout:hover {
  background: #4f46e5;
  color: white;
}
.hero {
  text-align: center;
  padding: 50px 20px;
  color: white;
  background: linear-gradient(135deg, #4f46e5, #7c3aed 50%, #ec4899);
}
.hero h1 {
  margin: 0;
  font-size: 34px;
}
.hero p {
  margin: 8px 0 0;
  opacity: 0.9;
}
.page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 30px 20px 50px;
}
.message {
  background: #fef2f2;
  color: #b91c1c;
  padding: 12px 16px;
  border-radius: 10px;
  font-weight: 600;
}
.info {
  text-align: center;
  color: #6b7280;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 24px;
}
</style>
