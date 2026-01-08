import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [tickers, setTickers] = useState(() => {
    const saved = localStorage.getItem('watchlist')
    return saved ? JSON.parse(saved) : []
  })
  const [newTicker, setNewTicker] = useState('')
  const [loading, setLoading] = useState(false)
  const [apiKey, setApiKey] = useState(() => {
    return localStorage.getItem('finnhub_key') || ''
  })
  const [showSettings, setShowSettings] = useState(false)
  const [sortAlpha, setSortAlpha] = useState(() => {
    return localStorage.getItem('watchlist_sort') === 'true'
  })

  // Save to localStorage whenever tickers change
  useEffect(() => {
    localStorage.setItem('watchlist', JSON.stringify(tickers))
  }, [tickers])

  // Save sort preference
  useEffect(() => {
    localStorage.setItem('watchlist_sort', sortAlpha)
  }, [sortAlpha])

  // Get sorted tickers for display
  const displayTickers = sortAlpha 
    ? [...tickers].sort((a, b) => a.symbol.localeCompare(b.symbol))
    : tickers

  // Save API key to localStorage
  useEffect(() => {
    localStorage.setItem('finnhub_key', apiKey)
  }, [apiKey])

  const fetchQuote = async (symbol) => {
    if (!apiKey) return null
    
    try {
      const response = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${apiKey}`
      )
      const data = await response.json()
      if (data.c) {
        return {
          price: data.c, // current price
          change: data.dp // percent change
        }
      }
    } catch (error) {
      console.error(`Error fetching ${symbol}:`, error)
    }
    return null
  }

  const addTicker = async (e) => {
    e.preventDefault()
    const symbol = newTicker.trim().toUpperCase()
    
    if (!symbol || tickers.some(t => t.symbol === symbol)) {
      setNewTicker('')
      return
    }

    const newEntry = {
      symbol,
      price: null,
      change: null,
      notes: '',
      lastUpdated: null
    }

    setTickers([...tickers, newEntry])
    setNewTicker('')

    // Fetch price data
    if (apiKey) {
      const quote = await fetchQuote(symbol)
      if (quote) {
        setTickers(prev => prev.map(t => 
          t.symbol === symbol 
            ? { ...t, price: quote.price, change: quote.change, lastUpdated: new Date().toLocaleTimeString() }
            : t
        ))
      }
    }
  }

  const removeTicker = (symbol) => {
    setTickers(tickers.filter(t => t.symbol !== symbol))
  }

  const updateNotes = (symbol, notes) => {
    setTickers(tickers.map(t => 
      t.symbol === symbol ? { ...t, notes } : t
    ))
  }

  const refreshAll = async () => {
    if (!apiKey || tickers.length === 0) return
    
    setLoading(true)
    
    // Finnhub requires individual calls per symbol
    const updates = {}
    for (const ticker of tickers) {
      try {
        const response = await fetch(
          `https://finnhub.io/api/v1/quote?symbol=${ticker.symbol}&token=${apiKey}`
        )
        const data = await response.json()
        if (data.c) {
          updates[ticker.symbol] = {
            price: data.c,
            change: data.dp
          }
        }
      } catch (error) {
        console.error(`Error fetching ${ticker.symbol}:`, error)
      }
    }
    
    setTickers(prev => prev.map(t => ({
      ...t,
      price: updates[t.symbol]?.price ?? t.price,
      change: updates[t.symbol]?.change ?? t.change,
      lastUpdated: updates[t.symbol] ? new Date().toLocaleTimeString() : t.lastUpdated
    })))
    
    setLoading(false)
  }

  const formatChange = (change) => {
    if (change === null || change === undefined) return '—'
    const formatted = change.toFixed(2)
    const prefix = change >= 0 ? '+' : ''
    return `${prefix}${formatted}%`
  }

  const formatPrice = (price) => {
    if (price === null || price === undefined) return '—'
    return `$${price.toFixed(2)}`
  }

  return (
    <div className="app">
      <header>
        <h1>📋 Watchlist</h1>
        <button className="settings-btn" onClick={() => setShowSettings(!showSettings)}>
          ⚙️
        </button>
      </header>

      {showSettings && (
        <div className="settings-panel">
          <label>
            Finnhub API Key:
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your Finnhub API key"
            />
          </label>
          <p className="settings-note">
            Get a free key at <a href="https://finnhub.io/register" target="_blank" rel="noopener noreferrer">finnhub.io</a> (60 calls/min free)
          </p>
        </div>
      )}

      <div className="controls">
        <form onSubmit={addTicker}>
          <input
            type="text"
            value={newTicker}
            onChange={(e) => setNewTicker(e.target.value)}
            placeholder="Enter ticker (e.g., AAPL)"
          />
          <button type="submit">Add</button>
        </form>
        <button 
          className="refresh-btn" 
          onClick={refreshAll} 
          disabled={loading || !apiKey}
        >
          {loading ? '↻ Refreshing...' : '↻ Refresh Prices'}
        </button>
        <button 
          className={`sort-btn ${sortAlpha ? 'active' : ''}`}
          onClick={() => setSortAlpha(!sortAlpha)}
          title="Sort alphabetically"
        >
          A→Z
        </button>
      </div>

      {!apiKey && (
        <div className="api-warning">
          ⚠️ Add your Finnhub API key in settings to fetch live prices
        </div>
      )}

      <div className="watchlist">
        {tickers.length === 0 ? (
          <div className="empty-state">
            No tickers yet. Add one above to get started!
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Ticker</th>
                <th>Price</th>
                <th>Change</th>
                <th>Notes</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {displayTickers.map(ticker => (
                <tr key={ticker.symbol}>
                  <td className="ticker-symbol">{ticker.symbol}</td>
                  <td className="price">{formatPrice(ticker.price)}</td>
                  <td className={`change ${ticker.change >= 0 ? 'positive' : 'negative'}`}>
                    {formatChange(ticker.change)}
                  </td>
                  <td className="notes-cell">
                    <textarea
                      value={ticker.notes}
                      onChange={(e) => updateNotes(ticker.symbol, e.target.value)}
                      placeholder="Add notes..."
                    />
                  </td>
                  <td>
                    <button 
                      className="remove-btn"
                      onClick={() => removeTicker(ticker.symbol)}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default App
