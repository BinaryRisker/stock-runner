"use client"

export default function TestTheme() {
  return (
    <div className="min-h-screen bg-background p-8">
      <h1 className="text-2xl font-bold text-foreground mb-4">Theme Test Page</h1>
      
      <div className="space-y-4">
        <div className="p-4 bg-background border border-border rounded">
          <p className="text-foreground">Background: bg-background</p>
          <p className="text-sm text-muted-foreground">CSS Variable: hsl(var(--background))</p>
        </div>
        
        <div className="p-4 bg-card border border-border rounded">
          <p className="text-card-foreground">Background: bg-card</p>
          <p className="text-sm text-muted-foreground">CSS Variable: hsl(var(--card))</p>
        </div>
        
        <div className="p-4 bg-white border border-border rounded">
          <p className="text-black">Background: bg-white (direct color)</p>
          <p className="text-sm text-gray-600">Direct Tailwind color</p>
        </div>
        
        <div className="p-4 border border-border rounded" style={{ backgroundColor: 'hsl(var(--background))' }}>
          <p className="text-foreground">Background: inline style with CSS variable</p>
          <p className="text-sm text-muted-foreground">style="backgroundColor: hsl(var(--background))"</p>
        </div>
      </div>
      
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-2">Current CSS Variables:</h2>
        <div className="p-4 bg-muted rounded font-mono text-sm">
          <div>--background: <span id="bg-value"></span></div>
          <div>--foreground: <span id="fg-value"></span></div>
          <div>--card: <span id="card-value"></span></div>
        </div>
      </div>
      
      <script dangerouslySetInnerHTML={{
        __html: `
          document.addEventListener('DOMContentLoaded', function() {
            const root = document.documentElement;
            const style = getComputedStyle(root);
            
            document.getElementById('bg-value').textContent = style.getPropertyValue('--background');
            document.getElementById('fg-value').textContent = style.getPropertyValue('--foreground');
            document.getElementById('card-value').textContent = style.getPropertyValue('--card');
          });
        `
      }} />
    </div>
  )
}

