import React from "react";
import {
  Divider,
  List,
  ListItem,
  ListItemText,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

/**
 * Define UserList, a React component of Project 4.
 */
function UserList () {
    const [users, setUsers] = React.useState(null);

    React.useEffect(() => {
        fetchModel("/user/list")
          .then(data => setUsers(data))
          .catch(err => console.error(err));
    }, []);

    if (!users) return <Typography>Loading...</Typography>;

    return (
      <div>
        <Typography variant="h6" style={{ padding: "16px" }}>
          User List
        </Typography>
        <List component="nav">
          {users.map((item) => (
            <React.Fragment key={item._id}>
              <ListItem button component={Link} to={`/users/${item._id}`}>
                 <ListItemText primary={`${item.first_name} ${item.last_name}`}/>
              </ListItem>
              <Divider />
            </React.Fragment>
          ))}
        </List>
      </div>
    );
}

export default UserList;
