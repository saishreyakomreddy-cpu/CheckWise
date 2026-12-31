import React from 'react';
import { Chessboard } from 'react-chessboard';

const Training = () => {
    return (
        <div>
            <Chessboard
            boardOrientation='white' 
            boardWidth={500}/>
        </div>
    );
};

export default Training;