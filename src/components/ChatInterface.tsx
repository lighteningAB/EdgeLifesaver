import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {DiagnosisResult} from '../models/diagnosis';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  diagnosis?: DiagnosisResult;
  error?: string;
}

interface ChatInterfaceProps {
  onSendMessage: (message: string) => Promise<void>;
  isLoading: boolean;
  error?: string;
  lastDiagnosis?: DiagnosisResult | null;
  onDiagnosisDisplayed?: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  onSendMessage,
  isLoading,
  error,
  lastDiagnosis,
  onDiagnosisDisplayed,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I can help you with medical diagnosis. Please describe the patient\'s symptoms and information.',
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (error) {
      addMessage(error, false, undefined, error);
    }
  }, [error]);

  useEffect(() => {
    if (lastDiagnosis) {
      addMessage(
        'I have completed the diagnosis based on the patient information and medical history.',
        false,
        lastDiagnosis
      );
      onDiagnosisDisplayed?.();
    }
  }, [lastDiagnosis, onDiagnosisDisplayed]);

  const addMessage = (
    text: string,
    isUser: boolean,
    diagnosis?: DiagnosisResult,
    errorMessage?: string
  ) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser,
      timestamp: new Date(),
      diagnosis,
      error: errorMessage,
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleSend = async () => {
    if (inputText.trim() === '' || isLoading) {
      return;
    }

    const userMessage = inputText.trim();
    setInputText('');
    addMessage(userMessage, true);

    try {
      await onSendMessage(userMessage);
    } catch (err) {
      addMessage(
        'An error occurred while processing your message.',
        false,
        undefined,
        err instanceof Error ? err.message : 'Unknown error'
      );
    }
  };

  const renderMessage = ({item}: {item: Message}) => {
    if (item.error) {
      return (
        <View
          style={[
            styles.messageContainer,
            item.isUser ? styles.userMessage : styles.botMessage,
            styles.errorMessage,
          ]}>
          <Text style={styles.errorText}>{item.text}</Text>
        </View>
      );
    }

    if (item.diagnosis) {
      return (
        <View
          style={[
            styles.messageContainer,
            item.isUser ? styles.userMessage : styles.botMessage,
          ]}>
          <Text style={styles.messageText}>{item.text}</Text>
          <View style={styles.diagnosisContainer}>
            <Text style={styles.diagnosisTitle}>Diagnosis:</Text>
            <Text style={styles.diagnosisValue}>{item.diagnosis.diagnosis}</Text>

            {item.diagnosis.conditions.length > 0 && (
              <>
                <Text style={styles.diagnosisTitle}>Conditions:</Text>
                {item.diagnosis.conditions.map((condition, index) => (
                  <Text key={index} style={styles.diagnosisValue}>
                    • {condition}
                  </Text>
                ))}
              </>
            )}

            <Text style={styles.diagnosisTitle}>Reasoning:</Text>
            <Text style={styles.diagnosisReasoning}>
              {item.diagnosis.reasoning}
            </Text>

            {item.diagnosis.recommendations.length > 0 && (
              <>
                <Text style={styles.diagnosisTitle}>Recommendations:</Text>
                {item.diagnosis.recommendations.map((rec, index) => (
                  <Text key={index} style={styles.diagnosisRecommendation}>
                    • {rec}
                  </Text>
                ))}
              </>
            )}
          </View>
        </View>
      );
    }

    return (
      <View
        style={[
          styles.messageContainer,
          item.isUser ? styles.userMessage : styles.botMessage,
        ]}>
        <Text style={styles.messageText}>{item.text}</Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item.id}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContent}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
      />

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#007AFF" />
          <Text style={styles.loadingText}>Processing...</Text>
        </View>
      )}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type your message..."
          placeholderTextColor="#999"
          multiline
          editable={!isLoading}
        />
        <TouchableOpacity
          style={[styles.sendButton, isLoading && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={isLoading || inputText.trim() === ''}>
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
  },
  messageContainer: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
  },
  botMessage: {
    alignSelf: 'flex-start',
    backgroundColor: 'white',
  },
  errorMessage: {
    backgroundColor: '#ffebee',
    borderColor: '#f44336',
    borderWidth: 1,
  },
  messageText: {
    fontSize: 16,
    color: '#333',
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
  },
  diagnosisContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  diagnosisTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 8,
  },
  diagnosisValue: {
    fontSize: 16,
    color: '#333',
    marginTop: 4,
  },
  diagnosisReasoning: {
    fontSize: 14,
    color: '#555',
    marginTop: 4,
    fontStyle: 'italic',
  },
  diagnosisRecommendation: {
    fontSize: 14,
    color: '#333',
    marginTop: 4,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: 'white',
  },
  loadingText: {
    marginLeft: 8,
    color: '#666',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  sendButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
});

