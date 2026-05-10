import React from "react";
import {
  Divider,
  List,
  ListItem,
  ListItemText,
  Typography,
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import { AuthContext } from "../../App";
import "./styles.css";

/**
 * Define UserList, a React component of Project 4.
 */
function UserList () {
    const [users, setUsers] = React.useState(null);
    const navigate = useNavigate();
    const { currentUser } = React.useContext(AuthContext);

    React.useEffect(() => {
        if (currentUser) {
            fetchModel("/user/list")
              .then(data => setUsers(data))
              .catch(err => console.error(err));
        }
    }, [currentUser]);

    if (!currentUser) return null;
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
                 
                 {/* Green bubble for photo count */}
                 <div style={{ backgroundColor: '#4caf50', color: 'white', borderRadius: '12px', padding: '2px 8px', fontSize: '0.8rem', marginRight: '8px' }} title="Photos">
                    {item.photoCount !== undefined ? item.photoCount : 0}
                 </div>
                 
                 {/* Red bubble for comment count */}
                 <div 
                    style={{ backgroundColor: '#f44336', color: 'white', borderRadius: '12px', padding: '2px 8px', fontSize: '0.8rem', cursor: 'pointer' }} 
                    title="Comments"
                    onClick={(e) => { 
                       e.preventDefault(); 
                       navigate(`/comments/${item._id}`); 
                    }}
                 >
                    {item.commentCount !== undefined ? item.commentCount : 0}
                 </div>

              </ListItem>
              <Divider />
            </React.Fragment>
          ))}
        </List>
      </div>
    );
}

export default UserList;
