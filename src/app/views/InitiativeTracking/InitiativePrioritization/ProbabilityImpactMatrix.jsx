import React from 'react';
import { HeatMapGrid } from 'react-grid-heatmap';
import { Container, Typography } from '@mui/material';

const ProbabilityImpactMatrix = () => {
    const xLabels = ['1', '2', '3', '4', '5'];
    const yLabels = ['5', '4', '3', '2', '1'];
    const data = [
        [1, 1, 2, 2, 2],
        [1, 1, 1, 1, 2],
        [1, 1, 1, 1, 2],
        [0, 1, 1, 1, 2],
        [0, 0, 0, 1, 2],
    ];

    const getColor = (value) => {
        if (value === 0) return '#03bb29'; // Green
        if (value === 1) return '#f55d30'; // Yellow
        if (value === 2) return '#fcccdd'; // Orange
    };

    return (
        <Container style={{ margin: '20px auto', width: '80%' }}>
            <Typography variant="h6" style={{ marginBottom: '20px' }}>
                Probability Impact Matrix
            </Typography>
            <HeatMapGrid
                data={data}
                xLabels={xLabels}
                yLabels={yLabels}
                cellStyle={(x, y, value) => ({ backgroundColor: getColor(value), border: '1px solid #ddd' })}
                cellHeight="50px"
                cellWidth="50px"
                xLabelsLocation={"bottom"}
                xLabelsStyle={() => ({ color: '#000', fontWeight: 'bold' })}
                yLabelsStyle={() => ({ color: '#000', fontWeight: 'bold' })}
                square
            />
        </Container>
    );
};

export default ProbabilityImpactMatrix;