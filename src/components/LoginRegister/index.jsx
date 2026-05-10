import React, { useState } from "react";
import { Typography, TextField, Button, Grid, Paper, Box, Alert } from "@mui/material";
import axios from "axios";

function LoginRegister({ onLogin }) {
  // Login State
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Register State
  const [regLoginName, setRegLoginName] = useState("");
  const [regFirstName, setRegFirstName] = useState("");
  const [regLastName, setRegLastName] = useState("");
  const [regLocation, setRegLocation] = useState("");
  const [regDescription, setRegDescription] = useState("");
  const [regOccupation, setRegOccupation] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPasswordCopy, setRegPasswordCopy] = useState("");
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/admin/login", { login_name: loginName, password: loginPassword });
      onLogin(res.data);
    } catch (err) {
      setLoginError(err.response?.data || "Login failed");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");
    if (regPassword !== regPasswordCopy) {
      return setRegError("Passwords do not match");
    }
    try {
      await axios.post("/user", {
        login_name: regLoginName,
        password: regPassword,
        first_name: regFirstName,
        last_name: regLastName,
        location: regLocation,
        description: regDescription,
        occupation: regOccupation
      });
      setRegSuccess("Successfully registered! You can now log in.");
      setRegLoginName("");
      setRegFirstName("");
      setRegLastName("");
      setRegLocation("");
      setRegDescription("");
      setRegOccupation("");
      setRegPassword("");
      setRegPasswordCopy("");
    } catch (err) {
      setRegError(err.response?.data || "Registration failed");
    }
  };

  return (
    <Grid container spacing={3} style={{ padding: '20px' }}>
      <Grid item xs={12} md={5}>
        <Paper style={{ padding: '20px' }}>
          <Typography variant="h5" gutterBottom>Login</Typography>
          {loginError && <Alert severity="error">{loginError}</Alert>}
          <form onSubmit={handleLogin}>
            <TextField fullWidth margin="normal" label="Login Name" value={loginName} onChange={e => setLoginName(e.target.value)} required />
            <TextField fullWidth margin="normal" label="Password" type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required />
            <Box mt={2}>
              <Button type="submit" variant="contained" color="primary">Login</Button>
            </Box>
          </form>
        </Paper>
      </Grid>
      <Grid item xs={12} md={7}>
        <Paper style={{ padding: '20px' }}>
          <Typography variant="h5" gutterBottom>Register</Typography>
          {regError && <Alert severity="error">{regError}</Alert>}
          {regSuccess && <Alert severity="success">{regSuccess}</Alert>}
          <form onSubmit={handleRegister}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Login Name" value={regLoginName} onChange={e => setRegLoginName(e.target.value)} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="First Name" value={regFirstName} onChange={e => setRegFirstName(e.target.value)} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Last Name" value={regLastName} onChange={e => setRegLastName(e.target.value)} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Location" value={regLocation} onChange={e => setRegLocation(e.target.value)} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Occupation" value={regOccupation} onChange={e => setRegOccupation(e.target.value)} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth multiline rows={2} label="Description" value={regDescription} onChange={e => setRegDescription(e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="password" label="Password" value={regPassword} onChange={e => setRegPassword(e.target.value)} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="password" label="Verify Password" value={regPasswordCopy} onChange={e => setRegPasswordCopy(e.target.value)} required />
              </Grid>
            </Grid>
            <Box mt={2}>
              <Button type="submit" variant="contained" color="secondary">Register Me</Button>
            </Box>
          </form>
        </Paper>
      </Grid>
    </Grid>
  );
}

export default LoginRegister;
