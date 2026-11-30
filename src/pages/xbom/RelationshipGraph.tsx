import { useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { useApp } from '../../contexts/AppContext';
import { ReactFlow, Background, Controls, MiniMap, type Node, type Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

export default function RelationshipGraph() {
  const { selectedProjectId } = useApp();
  const [rawNodes, setRawNodes] = useState<Node[]>([]);
  const [rawEdges, setRawEdges] = useState<Edge[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setSelectedNodeId(null);
    api
      .xbomGraph(selectedProjectId)
      .then((data) => {
        setRawNodes(data.nodes || []);
        setRawEdges(data.edges || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedProjectId]);

  const { nodes, edges, connectedCount } = useMemo(() => {
    if (!selectedNodeId) {
      return { nodes: rawNodes, edges: rawEdges, connectedCount: 0 };
    }

    const connectedNodeIds = new Set<string>();
    const connectedEdgeIds = new Set<string>();

    for (const e of rawEdges) {
      if (e.source === selectedNodeId) {
        connectedNodeIds.add(e.target);
        connectedEdgeIds.add(e.id);
      } else if (e.target === selectedNodeId) {
        connectedNodeIds.add(e.source);
        connectedEdgeIds.add(e.id);
      }
    }

    const styledNodes: Node[] = rawNodes.map((n) => {
      if (n.id === selectedNodeId) {
        return {
          ...n,
          style: {
            ...n.style,
            background: '#EFF6FF',
            border: '2px solid #2563EB',
            color: '#1E3A8A',
            fontWeight: 600,
            boxShadow: '0 0 0 4px rgba(37, 99, 235, 0.18)',
            opacity: 1,
          },
        };
      }
      if (connectedNodeIds.has(n.id)) {
        return {
          ...n,
          style: {
            ...n.style,
            background: '#F5F3FF',
            border: '2px solid #7C3AED',
            color: '#4C1D95',
            fontWeight: 600,
            boxShadow: '0 0 0 3px rgba(124, 58, 237, 0.16)',
            opacity: 1,
          },
        };
      }
      return {
        ...n,
        style: {
          ...n.style,
          opacity: 0.25,
          border: '1px solid #E2E8F0',
        },
      };
    });

    const styledEdges: Edge[] = rawEdges.map((e) => {
      const isConnected = connectedEdgeIds.has(e.id);
      if (isConnected) {
        const baseStroke = (e.style as any)?.stroke || '#7C3AED';
        return {
          ...e,
          animated: true,
          zIndex: 10,
          style: {
            ...e.style,
            stroke: baseStroke,
            strokeWidth: 2.5,
            opacity: 1,
          },
        };
      }
      return {
        ...e,
        animated: false,
        label: undefined,
        style: {
          ...e.style,
          opacity: 0.12,
        },
      };
    });

    return {
      nodes: styledNodes,
      edges: styledEdges,
      connectedCount: connectedNodeIds.size,
    };
  }, [rawNodes, rawEdges, selectedNodeId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">X-BOM Relationship Graph</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {selectedNodeId ? (
              <>
                Highlighting <span className="font-semibold text-violet-700">{connectedCount} connected node(s)</span>. Click canvas or node again to reset.
              </>
            ) : (
              <>
                Live software-to-cryptography relationships for <span className="font-medium text-gray-700">{selectedProjectId}</span> ({rawNodes.length} nodes, {rawEdges.length} edges) · Click any node to highlight connections.
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] text-gray-500 bg-white border border-gray-100 rounded-lg px-3 py-1.5 shadow-sm">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-100 border border-blue-600 inline-block"></span>
            Selected
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-violet-100 border border-violet-600 inline-block"></span>
            Connected
          </span>
          <span className="h-3 w-px bg-gray-200"></span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-green-500 inline-block"></span>
            Verified
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-amber-500 inline-block"></span>
            Candidate
          </span>
        </div>
      </div>
      <div className="xbom-card overflow-hidden h-[440px] sm:h-[540px] lg:h-[600px]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodeClick={(_, node) =>
            setSelectedNodeId((prev) => (prev === node.id ? null : node.id))
          }
          onPaneClick={() => setSelectedNodeId(null)}
          fitView
        >
          <Background />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>
    </div>
  );
}
