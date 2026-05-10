import './App.css';

import React from "react";
import { Grid, Typography, Paper } from "@mui/material";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import LoginRegister from "./components/LoginRegister";

export const AdvancedFeaturesContext = React.createContext();
export const AuthContext = React.createContext();

const App = (props) => {
  const [advancedFeatures, setAdvancedFeatures] = React.useState(false);
  const [currentUser, setCurrentUser] = React.useState(null);

  return (
      <AuthContext.Provider value={{ currentUser, setCurrentUser }}>
        <AdvancedFeaturesContext.Provider value={{ advancedFeatures, setAdvancedFeatures }}>
          <Router>
            <div>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TopBar />
                </Grid>
                <div className="main-topbar-buffer" />
                <Grid item sm={3}>
                  <Paper className="main-grid-item">
                    <UserList />
                  </Paper>
                </Grid>
                <Grid item sm={9}>
                  <Paper className="main-grid-item">
                    {currentUser ? (
                      <Routes>
                        <Route path="/users/:userId" element={<UserDetail />} />
                        <Route path="/photos/:userId" element={<UserPhotos />} />
                        <Route path="/comments/:userId" element={<UserComments />} />
                        <Route path="/users" element={<UserList />} />
                        <Route path="*" element={<Typography variant="h5" color="inherit">Please select a user</Typography>} />
                      </Routes>
                    ) : (
                      <Routes>
                        <Route path="*" element={<LoginRegister onLogin={(user) => setCurrentUser(user)} />} />
                      </Routes>
                    )}
                  </Paper>
                </Grid>
              </Grid>
            </div>
          </Router>
        </AdvancedFeaturesContext.Provider>
      </AuthContext.Provider>
  );
}

export default App;
