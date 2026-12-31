
export const baseUrl = process.env.REACT_APP_API_BASE_URL || "http://localhost:8080";

const ApiEndpoints = {
    USERS: {
      GET_DETAILS:(user) => `/api/user/${user}`,
      GET_STATS:(user) => `/api/user/${user}/stats`,
    },
    GAME:{
        GET_ALL:(user) =>`/api/user/${user}/games/archives`,
        GET_BY_MONTH: (user,year,month) =>`/api/user/${user}/games/${year}/${month}`,
        ANALYSE_GAME:`/api/games/analysis/analyseGame`,
    }
  };
  
  export default ApiEndpoints;
  