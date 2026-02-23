'use client'

import React, { useState, useEffect } from 'react';
import { Moon, Sun, RefreshCw, Search } from 'lucide-react';

// Custom hook for theme management
const useTheme = () => {
  const [isDark, setIsDark] = useState(true); // Default to dark mode

  useEffect(() => {
    // Only override if user explicitly prefers light mode
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      setIsDark(false);
    }
  }, []);

  useEffect(() => {
    // Update HTML class when theme changes
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  return { isDark, setIsDark };
};

// Typewriter animation component
const TypewriterText = ({ text, className = "" }: { text: string; className?: string }) => {
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, 50);

      return () => clearTimeout(timeout);
    }
  }, [currentIndex, text]);

  useEffect(() => {
    setDisplayText('');
    setCurrentIndex(0);
  }, [text]);

  return <span className={className}>{displayText}</span>;
};

const App = () => {
  const [adjective, setAdjective] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [fade, setFade] = useState(false);
  const [previousSuggestions, setPreviousSuggestions] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const { isDark, setIsDark } = useTheme();

  const getSuggestion = async (refresh = false) => {
    if (!adjective.trim() || isLoading) return;

    setIsLoading(true);
    setFade(true);
    setError(false);

    try {
      const response = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adjective,
          previousSuggestions: refresh ? previousSuggestions : [],
        }),
      });

      if (!response.ok) throw new Error('Request failed');

      const result = await response.json();

      setSuggestion(result.suggestion);
      setPreviousSuggestions(prev => [...prev, result.suggestion]);
    } catch (error) {
      console.error('Error fetching suggestion:', error);
      setError(true);
      setSuggestion('');
    } finally {
      setIsLoading(false);
      setFade(false);
    }
  };

  const handleInputChange = (e) => {
    setAdjective(e.target.value);
    setSuggestion('');
    setPreviousSuggestions([]);
    setError(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      getSuggestion();
    }
  };

  const handleRefresh = () => {
    if (suggestion && !isLoading) {
      getSuggestion(true);
    }
  };

  return (
    <div 
      className="min-h-screen transition-colors duration-300"
      style={{ 
        backgroundColor: isDark ? '#1B1917' : '#FAFAF9',
        color: isDark ? '#ffffff' : '#1B1917'
      }}
    >
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 flex justify-between items-center p-6">
        <h1 
          className="text-2xl font-serif italic font-light"
          style={{ color: '#A8A29D' }}
        >
          Better than very
        </h1>
        <button
          onClick={() => setIsDark(!isDark)}
          className={`p-2 rounded-full transition-colors ${
            isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'
          }`}
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </header>

      {/* Main content - centered on page */}
      <main className="min-h-screen flex items-center justify-center">
        <div className="w-full max-w-2xl px-6 space-y-8">
          {/* Input section */}
          <div 
            className={`flex justify-center transition-transform duration-500 ease-out ${
              suggestion || error ? '-translate-y-4' : 'translate-y-0'
            }`}
          >
            <div className="flex items-baseline gap-4 text-4xl font-serif">
              <span>Very</span>
              <div className="relative flex items-baseline gap-2">
                <input
                  type="text"
                  value={adjective}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  onBlur={() => adjective && !suggestion && getSuggestion()}
                  placeholder="happy"
                  className="border-b transition-colors duration-300 bg-transparent outline-none text-center text-4xl font-serif pb-3"
                  style={{
                    borderColor: '#A8A29D',
                    color: isDark ? '#ffffff' : '#1B1917',
                    width: '16rem',
                    borderBottomWidth: '1px'
                  }}
                />
                <button
                  onClick={() => adjective && getSuggestion()}
                  className={`p-2 transition-colors relative top-1 ${!adjective ? 'opacity-50 cursor-not-allowed' : ''}`}
                  style={{
                    color: '#A8A29D'
                  }}
                  disabled={!adjective}
                  aria-label="Search for alternative"
                >
                  <Search className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Result section */}
          {suggestion && (
            <div 
              className={`transition-opacity duration-300 ${
                fade ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-3">
                  <div className="text-6xl font-serif">
                    "<TypewriterText text={suggestion} />"
                  </div>
                  <button
                    onClick={handleRefresh}
                    disabled={isLoading}
                    className={`p-2 rounded-full transition-all duration-300 ${
                      isDark 
                        ? 'hover:bg-gray-800 disabled:opacity-50' 
                        : 'hover:bg-gray-100 disabled:opacity-50'
                    } ${isLoading ? 'animate-spin' : ''}`}
                    aria-label="Get another suggestion"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div 
              className="flex justify-center animate-shake"
            >
              <div 
                className="text-2xl font-serif"
                style={{ color: '#EF4444' }}
              >
                Let's try again
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Global styles */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500;600&display=swap');
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
        }
        
        .font-serif {
          font-family: 'EB Garamond', serif;
        }
        
        /* Dark mode styles */
        .dark {
          color-scheme: dark;
        }
        
        /* Fix for input placeholder color */
        input::placeholder {
          color: #A8A29D;
          opacity: 1;
        }
        
        /* Fix for input focus border */
        input:focus {
          border-color: #A8A29D;
          outline: none;
        }
      `}</style>
    </div>
  );
};

export default App;