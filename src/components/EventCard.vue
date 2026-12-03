<template>
  <div class="card">
    <img v-if="event.img" :src="event.img" :alt="event.title" />
    <div class="content">
      <h2>{{ event.title }}</h2>
      <p>{{ event.description }}</p>
      <p class="date">📅 {{ dateFormatee }}</p>
      <p class="price">{{ event.isFree ? "Gratuit" : event.price + " DH" }}</p>

      <div class="votes">
        <span>👍 Yes : {{ event.yesVotes }}</span>
        <span>👎 No : {{ event.noVotes }}</span>
      </div>

      <div class="buttons" v-if="!userVote">
        <button class="yes" @click="$emit('vote', 'yes')">Voter Yes</button>
        <button class="no" @click="$emit('vote', 'no')">Voter No</button>
      </div>
      <p v-else class="done">✅ Tu as voté « {{ userVote }} »</p>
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
  },
};
</script>

<style scoped>
.card {
  border: 1px solid #ddd;
  border-radius: 10px;
  overflow: hidden;
  background: white;
}
img {
  width: 100%;
  height: 180px;
  object-fit: cover;
}
.content {
  padding: 14px;
}
.date,
.price {
  color: #555;
  font-size: 14px;
}
.votes {
  display: flex;
  gap: 16px;
  margin-top: 10px;
  font-weight: bold;
}
.buttons {
  display: flex;
  gap: 10px;
  margin-top: 12px;
}
.buttons button {
  flex: 1;
  padding: 10px;
  border: none;
  border-radius: 6px;
  color: white;
  cursor: pointer;
  font-size: 15px;
}
.yes {
  background: #2e7d32;
}
.no {
  background: #c62828;
}
.done {
  margin-top: 12px;
  color: #2e7d32;
  font-weight: bold;
}
</style>
