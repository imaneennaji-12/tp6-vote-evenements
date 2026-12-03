<template>
  <div class="card">
    <div class="image">
      <img v-if="event.img" :src="event.img" :alt="event.title" />
      <span class="badge" :class="{ free: event.isFree }">
        {{ event.isFree ? "Gratuit" : event.price + " DH" }}
      </span>
    </div>

    <div class="content">
      <p class="date">📅 {{ dateFormatee }}</p>
      <h2>{{ event.title }}</h2>
      <p class="desc">{{ event.description }}</p>

      <!-- Barre de résultats -->
      <div class="bar">
        <div class="bar-yes" :style="{ width: pctYes + '%' }"></div>
      </div>
      <div class="stats">
        <span class="yes"
          >👍 {{ event.yesVotes || 0 }} Yes ({{ pctYes }}%)</span
        >
        <span class="no">👎 {{ event.noVotes || 0 }} No</span>
      </div>

      <div class="buttons" v-if="!userVote">
        <button class="btn yes-btn" @click="$emit('vote', 'yes')">
          👍 Yes
        </button>
        <button class="btn no-btn" @click="$emit('vote', 'no')">👎 No</button>
      </div>
      <p v-else class="done" :class="userVote">
        ✅ Tu as voté « {{ userVote }} »
      </p>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    event: { type: Object, required: true },
    userVote: { type: String, default: null },
  },
  emits: ["vote"],
  computed: {
    dateFormatee() {
      if (!this.event.date) return "";
      return this.event.date.toDate().toLocaleString("fr-FR", {
        dateStyle: "long",
        timeStyle: "short",
      });
    },
    // Pourcentage de Yes sur le total des votes
    pctYes() {
      const yes = this.event.yesVotes || 0;
      const no = this.event.noVotes || 0;
      const total = yes + no;
      return total === 0 ? 0 : Math.round((yes / total) * 100);
    },
  },
};
</script>

<style scoped>
.card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
  display: flex;
  flex-direction: column;
}
.card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 28px rgba(79, 70, 229, 0.18);
}
.image {
  position: relative;
}
img {
  width: 100%;
  height: 190px;
  object-fit: cover;
  display: block;
}
.badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: #4f46e5;
  color: white;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
}
.badge.free {
  background: #16a34a;
}
.content {
  padding: 18px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.date {
  margin: 0;
  color: #6366f1;
  font-size: 13px;
  font-weight: 600;
}
h2 {
  margin: 6px 0;
  font-size: 20px;
}
.desc {
  color: #6b7280;
  font-size: 14px;
  line-height: 1.5;
  flex: 1;
}
.bar {
  height: 8px;
  background: #fecaca;
  border-radius: 999px;
  overflow: hidden;
  margin-top: 12px;
}
.bar-yes {
  height: 100%;
  background: #22c55e;
  transition: width 0.4s;
}
.stats {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 600;
  margin-top: 8px;
}
.yes {
  color: #16a34a;
}
.no {
  color: #dc2626;
}
.buttons {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}
.btn {
  flex: 1;
  padding: 11px;
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s;
}
.btn:hover {
  transform: scale(1.04);
}
.yes-btn {
  background: #22c55e;
}
.no-btn {
  background: #ef4444;
}
.done {
  margin: 14px 0 0;
  padding: 10px;
  text-align: center;
  border-radius: 10px;
  font-weight: 600;
  font-size: 14px;
  background: #eef2ff;
  color: #4338ca;
}
</style>
