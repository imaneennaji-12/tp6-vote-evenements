<template>
  <div class="wrapper">
    <div class="box">
      <!-- Panneau gauche -->
      <div class="side">
        <div class="logo">🗳️</div>
        <h2>Campus Votes</h2>
        <p>
          Donne ton avis sur les événements de ton campus : un clic, une voix.
        </p>
        <ul>
          <li>✔ Un vote par événement</li>
          <li>✔ Résultats en temps réel</li>
          <li>✔ Réservé aux étudiants</li>
        </ul>
      </div>

      <!-- Formulaire -->
      <div class="form">
        <h1>{{ isRegister ? "Créer un compte" : "Bon retour 👋" }}</h1>
        <p class="subtitle">
          {{
            isRegister
              ? "Inscris-toi avec ton e-mail universitaire"
              : "Connecte-toi pour voter"
          }}
        </p>

        <label>E-mail universitaire</label>
        <input
          v-model="email"
          type="email"
          placeholder="prenom.nom@universite.ma"
        />

        <label>Mot de passe</label>
        <div class="password">
          <input
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="6 caractères minimum"
            @keyup.enter="submit"
          />
          <span class="eye" @click="showPassword = !showPassword">
            {{ showPassword ? "🙈" : "👁️" }}
          </span>
        </div>

        <p v-if="error" class="error">⚠️ {{ error }}</p>

        <button class="submit" @click="submit" :disabled="loading">
          {{
            loading ? "Patiente..." : isRegister ? "S'inscrire" : "Se connecter"
          }}
        </button>

        <p class="switch" @click="isRegister = !isRegister">
          {{
            isRegister
              ? "Déjà un compte ? Se connecter"
              : "Pas de compte ? S'inscrire"
          }}
        </p>
      </div>
    </div>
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
      showPassword: false,
      error: "",
      loading: false,
      // Domaines d'e-mails universitaires acceptés
      domainesAutorises: ["@um6p.ma", "@uca.ac.ma"],
    };
  },
  methods: {
    async submit() {
      this.error = "";

      const emailOk = this.domainesAutorises.some((d) =>
        this.email.toLowerCase().endsWith(d),
      );
      if (!emailOk) {
        this.error =
          "Utilise ton adresse e-mail universitaire (" +
          this.domainesAutorises.join(" ou ") +
          ").";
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
        "auth/email-already-in-use": "Cet e-mail est déjà utilisé.",
        "auth/weak-password":
          "Mot de passe trop faible (6 caractères minimum).",
        "auth/invalid-credential": "E-mail ou mot de passe incorrect.",
        "auth/invalid-email": "E-mail invalide.",
      };
      return messages[code] || "Une erreur est survenue.";
    },
  },
};
</script>

<style scoped>
.wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: linear-gradient(135deg, #4f46e5, #7c3aed 50%, #ec4899);
}
.box {
  display: flex;
  width: 100%;
  max-width: 880px;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
}
.side {
  flex: 1;
  padding: 40px;
  color: white;
  background: linear-gradient(160deg, #4338ca, #7c3aed);
}
.logo {
  font-size: 48px;
}
.side h2 {
  margin: 10px 0;
  font-size: 28px;
}
.side p {
  opacity: 0.9;
  line-height: 1.5;
}
.side ul {
  list-style: none;
  padding: 0;
  margin-top: 24px;
  line-height: 2;
}
.form {
  flex: 1;
  padding: 40px;
  display: flex;
  flex-direction: column;
}
.form h1 {
  margin: 0;
  font-size: 26px;
}
.subtitle {
  color: #6b7280;
  margin: 6px 0 22px;
}
label {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 6px;
}
input {
  width: 100%;
  padding: 12px 14px;
  margin-bottom: 16px;
  border: 1.5px solid #e5e7eb;
  border-radius: 10px;
  font-size: 15px;
  outline: none;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}
input:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
}
.password {
  position: relative;
}
.eye {
  position: absolute;
  right: 12px;
  top: 11px;
  cursor: pointer;
}
.error {
  background: #fef2f2;
  color: #b91c1c;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 14px;
  margin: 0 0 14px;
}
.submit {
  padding: 13px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  color: white;
  cursor: pointer;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  transition:
    transform 0.15s,
    opacity 0.2s;
}
.submit:hover {
  transform: translateY(-2px);
}
.submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.switch {
  text-align: center;
  color: #4f46e5;
  cursor: pointer;
  margin-top: 18px;
  font-size: 14px;
}

/* Mobile */
@media (max-width: 700px) {
  .box {
    flex-direction: column;
  }
  .side {
    padding: 24px;
  }
  .side ul {
    display: none;
  }
  .form {
    padding: 28px 24px;
  }
}
</style>
