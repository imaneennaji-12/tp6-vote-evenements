import { createRouter, createWebHistory } from "vue-router";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import LoginView from "../views/LoginView.vue";
import EventsView from "../views/EventsView.vue";

// Attend que Firebase dise si un utilisateur est connecté ou non
function getCurrentUser() {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "events",
      component: EventsView,
      meta: { requiresAuth: true },
    },
    { path: "/login", name: "login", component: LoginView },
  ],
});

// Protège la page des événements
router.beforeEach(async (to) => {
  const user = await getCurrentUser();
  if (to.meta.requiresAuth && !user) return "/login";
  if (to.path === "/login" && user) return "/";
});

export default router;
