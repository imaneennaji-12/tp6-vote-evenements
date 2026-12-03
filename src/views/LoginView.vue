<template>
  <div class="login">
    <h1>{{ isRegister ? "Inscription" : "Connexion" }}</h1>

    <input v-model="email" type="email" placeholder="Email universitaire" />
    <input
      v-model="password"
      type="password"
      placeholder="Mot de passe (6 caractères min.)"
    />

    <p v-if="error" class="error">{{ error }}</p>

    <button @click="submit" :disabled="loading">
      {{ isRegister ? "S'inscrire" : "Se connecter" }}
    </button>

    <p class="switch" @click="isRegister = !isRegister">
      {{
        isRegister
          ? "Déjà un compte ? Se connecter"
          : "Pas de compte ? S'inscrire"
      }}
    </p>
  </div>
</template>

<script>
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../firebase";

export default {
  data() {
    return {
      email: "",
      password: "",
      isRegister: false,
      error: "",
      loading: false,
    };
  },
  methods: {
    async submit() {
      this.error = "";

      // Vérification de l'email universitaire
      if (!this.email.endsWith("@uca.ac.ma")) {
        this.error = "Utilise ton adresse e-mail universitaire (@um6p.ma).";
        return;
      }

      this.loading = true;
      try {
        if (this.isRegister) {
          await createUserWithEmailAndPassword(auth, this.email, this.password);
        } else {
          await signInWithEmailAndPassword(auth, this.email, this.password);
        }
        this.$router.push("/");
      } catch (e) {
        this.error = this.messageErreur(e.code);
      } finally {
        this.loading = false;
      }
    },
    messageErreur(code) {
      const messages = {
        "auth/email-already-in-use": "Cet email est déjà utilisé.",
        "auth/weak-password":
          "Mot de passe trop faible (6 caractères minimum).",
        "auth/invalid-credential": "Email ou mot de passe incorrect.",
        "auth/invalid-email": "Email invalide.",
      };
      return messages[code] || "Une erreur est survenue.";
    },
  },
};
</script>

<style scoped>
.login {
  max-width: 360px;
  margin: 60px auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
input,
button {
  padding: 10px;
  font-size: 16px;
}
.error {
  color: red;
}
.switch {
  cursor: pointer;
  color: #1a73e8;
  text-align: center;
}
</style>
