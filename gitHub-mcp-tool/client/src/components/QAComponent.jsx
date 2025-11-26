import { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  Container,
  CircularProgress,
  Alert,
  Snackbar
} from '@mui/material';
import { mcpService } from '../services/mcpService';

const QAComponent = () => {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const connectToMCP = async () => {
      try {
        await mcpService.connect();
        setIsConnected(true);
      } catch (error) {
        setError('Failed to connect to the server. Please try again later.');
      }
    };
    connectToMCP();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const result = await mcpService.processMessage(question);
      setResponse(result);
      setQuestion(''); // Clear the input after successful submission
    } catch (error) {
      setError(error.message || 'An error occurred while processing your question.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    mcpService.clearHistory();
    setResponse('');
    setQuestion('');
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ color: '#1976d2' }}>
          AI Assistant
        </Typography>
        
        {!isConnected && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Connecting to server...
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Ask me anything..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            margin="normal"
            variant="outlined"
            multiline
            rows={3}
            disabled={!isConnected || isLoading}
            sx={{
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': {
                  borderColor: '#1976d2',
                },
              },
            }}
          />
          
          <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              sx={{ 
                minWidth: 120,
                '&:hover': {
                  backgroundColor: '#1565c0',
                }
              }}
              disabled={!isConnected || isLoading || !question.trim()}
            >
              {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Ask'}
            </Button>

            <Button
              variant="outlined"
              color="primary"
              size="large"
              onClick={handleClearChat}
              disabled={isLoading || (!response && !question)}
            >
              Clear Chat
            </Button>
          </Box>
        </form>

        {response && (
          <Paper 
            elevation={3} 
            sx={{ 
              mt: 4, 
              p: 3,
              backgroundColor: '#f8f9fa',
              borderRadius: 2,
              border: '1px solid #e0e0e0'
            }}
          >
            <Typography variant="h6" gutterBottom color="primary">
              Response:
            </Typography>
            <Typography 
              variant="body1" 
              sx={{ 
                whiteSpace: 'pre-wrap',
                lineHeight: 1.6
              }}
            >
              {response}
            </Typography>
          </Paper>
        )}

        <Snackbar
          open={!!error}
          autoHideDuration={6000}
          onClose={() => setError(null)}
        >
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        </Snackbar>
      </Box>
    </Container>
  );
};

export default QAComponent;
