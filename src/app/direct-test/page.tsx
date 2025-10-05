"use client"

import { useEffect, useState } from 'react'

export default function DirectStyleTest() {
  const [htmlClass, setHtmlClass] = useState('')
  const [bodyStyle, setBodyStyle] = useState('')

  useEffect(() => {
    const updateInfo = () => {
      setHtmlClass(document.documentElement.className)
      setBodyStyle(window.getComputedStyle(document.body).backgroundColor)
    }
    
    updateInfo()
    const interval = setInterval(updateInfo, 1000)
    return () => clearInterval(interval)
  }, [])

  const forceLight = () => {
    document.documentElement.className = 'light'
    document.body.style.backgroundColor = 'white'
  }

  const forceDark = () => {
    document.documentElement.className = 'dark'
    document.body.style.backgroundColor = '#020617'
  }

  const clearStyles = () => {
    document.documentElement.className = ''
    document.body.style.backgroundColor = ''
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      padding: '2rem',
      backgroundColor: 'white',
      color: 'black'
    }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>
        Direct Style Test
      </h1>
      
      <div style={{ 
        padding: '1rem', 
        border: '1px solid #ccc', 
        borderRadius: '8px',
        marginBottom: '1rem',
        backgroundColor: '#f9f9f9'
      }}>
        <p><strong>Current HTML Class:</strong> "{htmlClass}"</p>
        <p><strong>Body Background Color:</strong> {bodyStyle}</p>
        <p><strong>Page Background:</strong> This div has inline style backgroundColor: 'white'</p>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          onClick={forceLight}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Force Light (White)
        </button>
        
        <button 
          onClick={forceDark}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#1f2937',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Force Dark
        </button>
        
        <button 
          onClick={clearStyles}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#dc2626',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Clear Styles
        </button>
      </div>

      <div style={{ 
        padding: '1rem', 
        border: '1px solid #ccc', 
        borderRadius: '8px',
        backgroundColor: '#fff'
      }}>
        <h3 style={{ marginBottom: '0.5rem' }}>Test Areas:</h3>
        
        <div style={{ 
          padding: '1rem', 
          margin: '0.5rem 0',
          backgroundColor: 'white',
          border: '1px solid #ddd'
        }}>
          Direct white background (inline style)
        </div>
        
        <div className="bg-background" style={{ 
          padding: '1rem', 
          margin: '0.5rem 0',
          border: '1px solid #ddd'
        }}>
          Tailwind bg-background class
        </div>
        
        <div style={{ 
          padding: '1rem', 
          margin: '0.5rem 0',
          backgroundColor: 'hsl(var(--background))',
          border: '1px solid #ddd'
        }}>
          CSS variable hsl(var(--background))
        </div>
      </div>
    </div>
  )
}

