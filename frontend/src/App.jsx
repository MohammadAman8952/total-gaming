
import { Routes, Route, useLocation } from "react-router";

import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Members from "./pages/Members";
import MemberProfile from "./pages/MemberProfile";
import TGL from "./pages/TGL";
import TGLDetails from "./pages/TGLDetails";
import Stats from "./pages/Stats";

import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import CreateTournament from "./pages/CreateTournament";
import EditTournament from "./pages/EditTournament";
import ManageParticipants from "./pages/ManageParticipants";
import ManageMatches from "./pages/ManageMatches";
import ManageMembers from "./pages/ManageMembers";
import ManageHighlights from "./pages/ManageHighlights";

import AdminRoute from "./features/auth/AdminRoute";

const App = () => {
  const location = useLocation();

  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    <>
      {!isAdminPage && <Navbar />}

      <main className={isAdminPage ? "" : "pt-20"}>
        <Routes>
          {/* PUBLIC ROUTES */}
          <Route path="/" element={<Home />} />
          <Route path="/members" element={<Members />} />
          <Route path="/members/:id" element={<MemberProfile />} />
          <Route path="/tgl" element={<TGL />} />
          <Route path="/tgl/:id" element={<TGLDetails />} />
          <Route path="/stats" element={<Stats />} />

          {/* ADMIN LOGIN */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* PROTECTED ADMIN ROUTES */}
          <Route
            path="/admin/dashboard"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/members"
            element={
              <AdminRoute>
                <ManageMembers />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/highlights"
            element={
              <AdminRoute>
                <ManageHighlights />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/tournaments/create"
            element={
              <AdminRoute>
                <CreateTournament />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/tournaments/:id/edit"
            element={
              <AdminRoute>
                <EditTournament />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/tournaments/:id/participants"
            element={
              <AdminRoute>
                <ManageParticipants />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/tournaments/:id/matches"
            element={
              <AdminRoute>
                <ManageMatches />
              </AdminRoute>
            }
          />
        </Routes>
      </main>
    </>
  );
};

export default App;
