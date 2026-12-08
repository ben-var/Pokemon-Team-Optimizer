import{i as e,n as t}from"./index-4UOZVBbv.js";var n=`package edu.miracosta.cs113;
/** This class is the frame for which the graph will be built on.
 * A matrix graph should be more efficient if the graph were to be undirected 
 * with a lot of choices for pokemon it could become dense quickly.
 * 
 * Author: Michael McDermott and Ben Vargas
 * 
 */
import java.util.*;
public class MatrixGraph<V,W> {
	
	//Data Fields
	private Map<V, Integer> vertices;	// Map that uses the vertices as the key to retrieve the indexes
	private Map<Integer, V> indexes;	// Map that uses the indexes as a key to hold the vertices
	private int numVertices;				// number of vertices in graph
	private int numEdges;					// number of edges on graph
	private boolean directed;				// tells if directed graph or not
	private double edgesWeighted[][];		// 2D array to keep track of edges and stores the weighted values 
	
	
	public static void main(String args[]) {
		PokeTeam team= new PokeTeam();
		team.addPlayer(team.allPokemon.get(90));
		team.addPlayer(team.allPokemon.get(40));
		team.addPlayer(team.allPokemon.get(12));
		team.addPlayer(team.allPokemon.get(2));
		team.addPlayer(team.allPokemon.get(33));
		System.out.println("TEAM BEFORE SUGGESTION");
		System.out.println(team.getTeam().toString());
		System.out.println();
		System.out.println("MAKING SUGGESTION: ");
		System.out.println();
		Pokemon suggestion = team.makeSuggestion();
		System.out.println("SUGGESTED POKEMON: "+ suggestion.getName());
		team.addPlayer(suggestion);
		System.out.println("TEAM AFTER ADDING SUGGESTION");
		System.out.println();
		System.out.println(team.getTeam().toString());
		
		
	}
	
	
	/**Creates a standard empty graph with number of vertices
	 * 
	 * @param numV	the number of vertices
	 * @param directed	whether graph is directed or not
	 */
	public MatrixGraph(int numV, boolean directed) {
		this.directed = directed;
		numVertices = 0;
		edgesWeighted = new double[numV][numV];
		numEdges = 0;
		vertices = new HashMap<V, Integer>(numV);
		indexes = new HashMap<Integer, V>(numV);
		// sets all edges to positive infinity
		for(int i = 0; i < numV; i++) {
			for(int j = 0; j < numV; j++) {
				edgesWeighted[i][j] = Double.POSITIVE_INFINITY;	
			}
		}
	}
	
	/**Adds a vertex to the graph
	 * and updates the size of the matrix, number of vertices, and number of edges
	 * 
	 * @param monster
	 */
	public void addVertex(V vertex) {
		int index = numVertices;
		if(numVertices <= edgesWeighted.length){
			if(!vertices.containsKey(vertex)) {
				vertices.put(vertex, index);
				indexes.put(index, vertex);
				numVertices++;
			}	
		}
	}
	
	/**Removes a vertex from the graph and 
	 * also removes all edges associated with it
	 * 
	 * @param vertexToRemove
	 */
	public void removeVertex(V vertexToRemove){
		int index = vertices.get(vertexToRemove);
		vertices.remove(vertexToRemove);
		indexes.remove(index);
		removeAllEdgesFrom(vertexToRemove);
		numVertices--;	
	}
	
	/**Checks for presence of source and destination vertices in the maps, 
	 * then updates the matrix of weights and increments the number of edges.
	 * 
	 * @param src
	 * @param dest
	 * @param wght
	 */
	public void addEdge(V src, V dest, double wght) {
		//then makes sure both the source and destination vertice exist
		//if they dont exist, they are created and added to the graph

			if(!vertices.containsKey(src)){
				addVertex(src);
			}
			if(!vertices.containsKey(dest)) {
				addVertex(dest);
			}
		
		int srcNum = vertices.get(src);
		int destNum = vertices.get(dest);
		edgesWeighted[srcNum][destNum] =  wght;
		numEdges++;	
	}
	
	/**Removes one edge that is specified by src and dest vertices
	 * 
	 */
	public void removeEdge(V src, V dest){
		if(hasEdge(src, dest)) {
			numEdges--;
		}
		setWeight(src, dest, Double.POSITIVE_INFINITY);
	}
	
	/**Removes all edges attached to the vertex
	 * 
	 * @param vertex the vertex to remove all edges attached to it
	 */
	public void removeAllEdgesFrom(V vertex){
		// check to make vertex exists
		if(vertices.containsKey(vertex)){
			//find out where it is
			int index = vertices.get(vertex);
			// use that value to go through the 2D array and remove the values for the weights associated.
			for(int i = 0; i < edgesWeighted.length; i++) {
				edgesWeighted[index][i] = Double.POSITIVE_INFINITY;
			}
		}
	}
		
	/**Sets the weight for the edge between two adjacent vertices.
	 * Almost the same ass addEdge, but does not increment the number of edges
	 * @param src	the first vertice
	 * @param dest  second one its connected to 
	 * @param wght	the weight thats supposed to be on the edge
	 */
	public void setWeight(V src, V dest, double wght) {
		//then makes sure both the source and destination vertice exist
		//if they dont exist, they are created and added to the graph
			if(!vertices.containsKey(src)){
				addVertex(src);
			}
			if(!vertices.containsKey(dest)) {
				addVertex(dest);
			}
		int srcNum = vertices.get(src);
		int destNum = vertices.get(dest);
		edgesWeighted[srcNum][destNum] =  wght;
	}
	
	/**Checks to see if there is an edge between two vertices
	 * 
	 */
	public boolean hasEdge(V src, V dest){
		boolean hasEdge;
		int source = vertices.get(src);
		int destination = vertices.get(dest);
		if(edgesWeighted[source][destination] != Double.POSITIVE_INFINITY){
			hasEdge = true;
		}
		else {
			hasEdge = false;
		}
		return hasEdge;
	}
	
	/**Gets the vertex of the smallest edge attached to a specified vertex
	 * (sort of like djistraks alg)
	 * @param src the vertex to check all the edges attached to it
	 * @return the vertex that has the smallest edge
	 */
	public V getSmallestEdge(V src){
			
			int location = vertices.get(src);
			double smallestEdge = Double.POSITIVE_INFINITY;
			for(int i = 0; i < edgesWeighted.length; i++) {
				if(edgesWeighted[vertices.get(src)][i] <= smallestEdge) {			
					smallestEdge = edgesWeighted[vertices.get(src)][i];
					location = i;
				}
			}
			if(location > numVertices) {
				return null;
			}
			else{
				return indexes.get(location);
			}
		}
	
	
	/**Returns the number of vertices in the graph
	 * @return number of vertices
	 */
	public int getNumV() {
		return numVertices;
	}
	
	/**Tells if the graph is a directed graph or not
	 * @return directed boolean true if directed, false if not
	 */
	public boolean isDirected() {
		return directed;
	}
		
	
	public Iterator<V> edgeIterator(V source) {
		
		return null;
		
	}
	

	public class Edge<E> {
		public V dest;
		public V src;
		public double weight;
		
		public Edge(V src, V dest, double weight) {
			this.dest = dest;
			this.src = src;
			this.weight = weight;
		}
		
		public Edge(V src, V dest) {
			this.src = src;
			this.dest = dest;
			weight = 0;
		}
		
		public V getSource(){
			return this.src;
		}
		
		public V getDest(){
			return this.dest;
		}
		
		public String toString(){
			return "Source: " + src.toString() + ", Destination: " + dest.toString() + ", Weight: " + weight;	
		}	
	}
	
}
`,r=`package edu.miracosta.cs113;
/**
 * PokeTeam.java
 * 		This class handles holding the pokemon objects,
 * 		adding them to the team, comparing the pokemon, 
 * 		and keeping track of the teams balance from its
 * 		weaknesses and resistances.
 * 
 * Authors: Michael McDermott, Ben Vargas
 */
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Queue;
import java.util.HashSet;
import java.util.ArrayDeque;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Scanner;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
public class PokeTeam {
	
	final int MAX_SIZE = 6; // size of pokemon team can only have 6 pokemon
	public int tier;		// highest tier of pokemon in the team (tier of the team)
	char[] setOfStyles;		// styles in the team
	//int numberOfPlayers;	// how many players are in the team out of 6 //Josh C
	private MatrixGraph<Pokemon, Double> PokeGraph;	//graph used to find the best suggestion for the team
	public ArrayList<Pokemon> allPokemon = new ArrayList<Pokemon>();	//list of all the gen1 pokemon that is narrowed down for the suggestion
	public ArrayList<Pokemon> team = new ArrayList<Pokemon>(MAX_SIZE);	//actual team of 6 pokemon that user creates
	TypeRatioGenerator typeGen = new TypeRatioGenerator();				// used to get ratios of all the types to pick the best type
	
    public Map<Double, String> TeamTypeOptions = new HashMap<Double, String>();
    public Map<String, Double> TeamRatiosByType = new HashMap<String, Double>();
    ArrayDeque<String> typeRanking = suggestType();
	/**Default constructor, loads in the list of all pokmemon, 
	 * does not add any pokemon to the team
	 */
	public PokeTeam() {
		loadPokemonList("PokeData.txt");
		tier = 0;
		// PokeGraph is only created when a suggestion is being made. 

	}
	
	/**Adds a pokemon object to the arraylist of players
	 * pre: the list does not have the pokemon in it
	 * post: the pokemon is added to the list
	 * @param newPlayer the pokemon to be added to the team
	 */
	public void addPlayer(Pokemon newPlayer) {
	
		//has to check to make sure there aren't already 6 players on the team
		if(team.size() < MAX_SIZE) {
			// add the pokemon to the team
			team.add(newPlayer);
			// increment how many players are on the team
			//numberOfPlayers++;
		}
		else {
			// there's already 6 players on the team.
			System.out.println("Team can have at most 6 players.");
		}	
	}
	
	/**Gets the Pokemon in the location of the ArrayList
	 * 
	 * @param location location of the pokemon
	 * @return Pokemon in the specified location of the ArrayList
	 */
	public Pokemon getPlayer(int location) {
		return team.get(location);
	}
	
	/**Gives the arraylist of the team members
	 * 
	 * @return the arraylist of pokemon in the team
	 */
	public ArrayList <Pokemon> getTeam() {
		return team;
	}
	
	/**calls private helper methods to look at the 
	 * current team, determine the best tier,
	 * style, and type needed, then narrows down
	 * a set of pokemon objects. A graph is generated
	 * from that set using different weights
	 * TODO: FIGURE OUT HOW TO HANDLE THE TEAM HAVING NO POKEMON IN IT AND MAKING A SUGGESTION
	 * 		THE GRAPH NEEDS TO HAVE ONE POKEMON ALREADY IN THE TEAM TO ADD MORE NODES TO THE GRAPH
	 * 		AND TO PUT EDGES WITH WEIGHTS BETWEEN THEM
	 * 
	 * pre: uber tier needs to be patched if any other uber pokemon are added
	 */
	public Pokemon makeSuggestion(){
		Pokemon suggestion;
		// if there are no pokemon in the team at all, a default first suggestion is made(zapdos)
		if(team.isEmpty()) {
		suggestion = allPokemon.get(145);
		}
		else {
			Queue<Pokemon> candidates = new ArrayDeque<Pokemon>();
			char styleNeeded = calcAtkStyle();
			int tier = calcTier();
			ArrayDeque<String> suggestedTypes = suggestType();
			
			Pokemon dummyPokemon = new Pokemon();	
			
			boolean resetAlready = false;
			
			while(candidates.isEmpty()) {
				
				// if all types left have been exhausted previously used types become allowed.
				if(suggestedTypes.isEmpty()) {
					suggestedTypes = typeGen.getDefaultBestDefTypes();
					
					//will lower the tier if all types have been checked already.
					if (resetAlready) {
						tier--;
						resetAlready = false;
					} else {
						resetAlready = true;
					}
				}
				
				//loop through list of pokemon to find eligible ones for set
				for(Pokemon candidate: allPokemon) {
					//checks the pokemons details to see if eligible (if the pokemon has the style, attack type, tier, and type)
					String[] candidateTypes = candidate.getTypesArray();			
					
					if( (candidate.getTier() == tier) && 
							(candidate.getStyle() == styleNeeded) && 
							(!this.hasPokemon(candidate.getID())) &&
							(suggestedTypes.peek().equalsIgnoreCase(candidateTypes[0]) || 
							  suggestedTypes.peek().equalsIgnoreCase(candidateTypes[1]) ) ) {
							//add the pokemon candidate to the queue of candidates	
							candidates.add(candidate);
					}
				}
				
				suggestedTypes.poll(); // pops the type off the ArrayDeque
			}
			
			// Polls a candidate from the queue, generates the weight for it, then adds it to the graph
			// with the edge between the candidate and the first team member
			// add dummy pokemon before adding all the vertices and edges
			PokeGraph = new MatrixGraph<Pokemon, Double>(candidates.size()+1,false);
			PokeGraph.addVertex(dummyPokemon);	
			while(!candidates.isEmpty()) {
				Pokemon possibleTeamMember = candidates.poll();
				//generate the weight for possible team member and first team member
				double weight = generateWeight(possibleTeamMember);
				// add the possible team member to the graph and add an edge between them	
				PokeGraph.addVertex(possibleTeamMember);
				PokeGraph.addEdge(dummyPokemon, possibleTeamMember, weight);
			}
			/**
			 * after graph is made, call the graphs GetSmallestEdge(Pokemon source)
			 * which should return a pokemon, 
			 */
			 suggestion = PokeGraph.getSmallestEdge(dummyPokemon);
			}
		
	System.out.println("Pokemon Suggested: " + suggestion.getName());
	return suggestion;
	}
	
	/**
	 * hasPokemon
	 * <p>
	 * Looks for a pokemon in a poketeam using ID.
	 * @param id
	 * 		- int ID number of a pokemon to search for
	 * @return
	 * 		- true if pokemon is in team, false otherwise.
	 */
	private boolean hasPokemon(int id) {
		for (Pokemon p : team) {
			if (p.getID() == id) {
				return true;
			}
		}
		return false;
	}
	
	
	/** 
	* method used to suggest a type based on the current team
	*
	* Returns an ArrayDeque that has a FIFO order of best types to add
	*
	* TODO to write up formal documentation for this method.
	*/
	private ArrayDeque<String> suggestType(){
		if(team.size() == 0) {
			return typeGen.getDefaultBestDefTypes();
		}
		ArrayDeque<String> suggestionQueue;
		
		HashSet<String> existingTypeSet = this.getExistingTypes();	
		
		ArrayList<String> existingTypeList = new ArrayList<String>();
		for (String s : existingTypeSet) {
			existingTypeList.add(s);
		}
		
		suggestionQueue  = typeGen.getTypeSuggestionQueue(existingTypeList);
		return suggestionQueue;
	}
	
	
	/**looks at a pokemon and the team and generates a weight for the new pokemon 
	 * The smaller the weight, the better of a pair they are.
	 * Weight is generated by looking at their types and how balanced 
	 * 
	 * TODO: need to figure out how to actually determine the values for each characteristic
	 * 		of a pokemon compared to the team.
	 * 
	 * @param subject, the pokemon being compared to the team
	 * @return weight 	the weight for that pokemon
	 */
	private double generateWeight(Pokemon subject){
		// weight starts at infinity	
		double weight = Double.POSITIVE_INFINITY;
		//need to get both types of the pokemon
		// compare both types and find a numerical value to add for the two types
		String[] subjectTypes = subject.getTypesArray();
		
		double value = 1;
		while(!typeRanking.isEmpty()){
			TeamRatiosByType.put(typeRanking.poll(), value);
			value++;
		}	
		TeamRatiosByType.put("null", 0.0);
		weight = TeamRatiosByType.get(subjectTypes[0]) + TeamRatiosByType.get(subjectTypes[1]);
		return weight;
	}
	
	/**
	 * 
	 * @return
	 */
	public HashSet<String> getExistingTypes() {
		HashSet<String> existingTypes = new HashSet<String>();
		String[] types;
		
		for (Pokemon p : team) {
			types = p.getTypesArray();
			existingTypes.add(types[0]);
			
			if (types[1] != "null") {
				existingTypes.add(types[1]);
			}
		}
		return existingTypes;
	}
	
	/**Outputs the list of all 151 pokemon and their data
	 */
	public void displayAllPokemonData(){
		for(Pokemon pokemon : allPokemon) {
			System.out.println(pokemon.toString());
		}
	}
	
	/**Removes a player from the team at the given index
	 * @param index	the location of the pokemon to be removed
	 */
	public void removePlayer(int index) {
		team.remove(index);	
	}
	
	/**Goes through an external file and reads in all the data
	 * to create new pokemon objects and add them to an existing 
	 * arraylist
	 * @param file	the file specified by program to read in
	 */
	private void loadPokemonList(String file) {
		int id;
		String name;
		String type1;
		String type2;
		char atkStyle;
		String tier;	
		int arLocation = 0;
		try{
			Scanner pokemonFile = new Scanner(new FileInputStream(file));
			while(pokemonFile.hasNext()) {
			 id = pokemonFile.nextInt();
			 name = pokemonFile.next();
			 type1 = pokemonFile.next();
			 type2 = pokemonFile.next();
			 atkStyle = pokemonFile.next().charAt(0);
			 tier = pokemonFile.next();	 
			Pokemon newPokemon = new Pokemon(id, name, type1, type2, atkStyle, tier);
			allPokemon.add(arLocation, newPokemon);
			arLocation++;
			}
			pokemonFile.close();
		}
		catch(FileNotFoundException e) {
        	System.err.println("PokeData file was not found");
        	throw new IllegalStateException();
        } catch (NoSuchElementException e) {
        	System.err.println(e.getMessage());
        	System.err.println(e.getClass());
        	// need to determine what is causing this exception to be thrown
        }
	}
	
	/**Iterates over the ArrayList of team
	 * and compares each pokemon objects tier
	 * and returns the largest tier integer
	 * @return highestTier the largest tier found
	 * in the team of pokemon
	 */
	private int calcTier() {
		int highestTier = 1; 
		if(team.isEmpty()) {
			highestTier = 4;
		}	
		else {
			for(Pokemon element : team) {
			
			if (element.getTier() > highestTier)
				highestTier = element.getTier();
			}
		}
		return highestTier;
	}

	/**Iterates over the ArrayList of team
     * and compares each pokemon objects attack style
     * and returns the suggested attack style
     * @return atkStyleNeeded
     * in the team of pokemon
     */
    private char calcAtkStyle() {
        char atkStyleNeeded;
       int a = 0;
       int d = 0;
       int s = 0;
       int smallestNum = 100;
       	for(Pokemon element: team) {
        	
            if(element.getStyle() == 'A'){
            	a++;
            }
            else if(element.getStyle() == 'D') {
               d++;
            }
            else if(element.getStyle() == 'S') {
               s++;
            }
        }
       	if(a < smallestNum) {
       		smallestNum = a;
       	}
       	if(d < smallestNum) {
       		smallestNum = d;
       	}
       	if(s < smallestNum) {
       		smallestNum = s;
       	}
       	if(smallestNum == a) {
       		atkStyleNeeded = 'A';
       	}
       	else if(smallestNum == d) {
       		atkStyleNeeded = 'D';
       	}
       	else {
       		atkStyleNeeded = 'S';
       	}
        
        return atkStyleNeeded;
    }
    
    /**Loops and adds pokemon to the ArrayList team
     * until the team has reached its max size
     * 
     * @return team the ArrayList of the pokemon in the team
     */
    public ArrayList<Pokemon> fillTeam(){
    	Pokemon sugg;
    	while(team.size() < MAX_SIZE) {
    		sugg = makeSuggestion();
    		team.add(sugg);
    	}
    	return team;
    }
}
`,i=`package edu.miracosta.cs113;
/**
 * Pokemon.java
 * 		This class contains the constructors, variables, and methods
 * 		needed for Pokemon objects that will be used in the PokeTeam.
 * 
 * 
 */

public class Pokemon  {

	//Data Fields
	private int ID;
	public String name;
	public String[] types = new String[2];
	public char atkStyle;
	public int tier;
	
	
	/** Default constructor
	 * initializes all variables to default */
	public  Pokemon() {
		setName("Missingno.");
		setTypes("null", "null");
		setStyle('z');
		setTier(" ");
		setID(0);	
	}
	
	/** Constructor containing just the name */
	public Pokemon(String name) {
		setID(0);
		setName(name);
		setTypes("null", "null");
		setStyle('z');
		setTier(" ");
		
	}
	
	/** Constructor containing just name and pokemon types */
	public Pokemon(String name, String type1, String type2) {
		setID(0);
		setName(name);
		setTypes(type1, type2);
		setStyle('z');
		setTier(" ");
		
	}
	
	/** Constructor containing just name, pokemon types, and attack styles */
	public Pokemon(String name, String type1, String type2, char style) {
		setID(0);
		setName(name);
		setTypes(type1, type2);
		setStyle(style);
		setTier(" ");
		
	}
	
	/** Constructor containing just name, pokemon types, attack styles, and its tier
	 */
	public  Pokemon(String name, String type1, String type2, char style, String tier) {
		setID(0);
		setName(name);
		setTypes(type1, type2);
		setStyle(style);
		setTier(tier);	
	}
	
	/** Constructor containing just name, pokemon types, attack styles, its tier and ID
	 */
	public Pokemon(int ID, String name, String type1, String type2, char style, String tier) {
		setID(ID);
		setName(name);
		setTypes(type1, type2);
		setStyle(style);
		setTier(tier);
	}
	
	/** Mutator method to set the name
	 * @param name	The name for the pokemon
	 * @return void
	 */
	public void setName(String name) {
		this.name = name;
	}
	
	/** Accessor method to get the name
	 * @return name	The name of the pokemon
	 */
	public String getName(){
		return name;
	}
	
	/** Mutator method to set the two types
	 * @param type1	the first type
	 * @param type2 the second type
	 * @return void
	 */
	public void setTypes(String type1, String type2) {
		types[0] = type1;
		types[1] = type2;
		
	}
	
	/** Accessor method to get the types
	 * @return the types toString method
	 */
	public String getTypes() {
		return types[0] + "/" + types[1];
	}
	
	public String[] getTypesArray() {
		return types;
	}
	
	/** Mutator method to set the tier
	 * @param tier The tier of the pokemon
	 * @return void
	 */
	public void setTier(String tier) {
		
		switch(tier){
			case " ":
				this.tier = 0;	
				break;
			case "LC":
				this.tier = 1;
				break;
			case "UU":
				this.tier = 2;
				break;
			case "OU":
				this.tier = 3;
				break;
			case "UBER":
				this.tier = 4;
				break;	
		}
	}
	
	/** Accessor method to get the tier
	 * @return tier	an integer of the tier
	 */
	public int getTier() {
		return tier;
	}
	
	/** Mutator method to set the attack style
	 * @param style	The attack style of the pokemon
	 * @return void
	 */
	public void setStyle(char style) {
		atkStyle = style;
	}
	
	/** Accessor method to get the attack style
	 * @return the attack style
	 */
	public char getStyle() {
		return atkStyle;
	}
	
	/** Mutator method to set the ID
	 * @param ID	the id for the pokemon
	 * @return void
	 */
	public void setID(int ID) {
		this.ID = ID;
	}
	
	/** Accessor method to get the ID
	 * @return ID
	 */
	public int getID() {
		return ID;
	}
	
	public String toString() {
		return "Name: " + name + "\\n" + "Type: " + types[0] + ", " +types[1]  + "\\n" + "Tier: " + tier + "\\n";
	}
}
`,a=`package edu.miracosta.cs113;

/**
 * PokemonTeamBuilder.java
 * 
 * This holds the User Interface that allows the User to
 * interact with the program. 
 * 
 * 
 * @author Joshua Cervantes
 */

import java.awt.EventQueue;
import javax.swing.JFrame;
import java.awt.BorderLayout;
import javax.swing.JPanel;
import javax.swing.ListCellRenderer;
import javax.swing.border.LineBorder;
import java.awt.Color;
import java.awt.Component;
import javax.imageio.ImageIO;
import javax.swing.DefaultComboBoxModel;
import javax.swing.Icon;
import javax.swing.ImageIcon;
import javax.swing.JComboBox;
import javax.swing.JLabel;
import javax.swing.JList;
import javax.swing.JOptionPane;
import java.awt.Font;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.Scanner;
import java.util.Locale.LanguageRange;

import javax.swing.JButton;

public class PokemonTeamBuilder {

	private JFrame frame;
	private ArrayList<Pokemon> pokelist = new ArrayList<Pokemon>(151);
	private BufferedImage bigImg = null;
	private PokeTeam MyTeam = new PokeTeam();
	private String message= "Please Select a Valid Pokemon";
	
	/**
	 * Launch the application.
	 */
	public static void main(String[] args) {
		
		EventQueue.invokeLater(new Runnable() {
			public void run() {
				try {
					PokemonTeamBuilder window = new PokemonTeamBuilder();
					window.frame.setVisible(true);
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
		});
	}
	

	/**
	 * Create the application.
	 */
	public PokemonTeamBuilder() {
		initialize();
	}

	/**
	 * Initialize the contents of the frame.
	 */
	private void initialize() {
		
		//populates the pokelist with all the pokemon
		pokepop();
		
		frame = new JFrame();
		frame.setBounds(400, 100, 1500, 700);
		frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
		frame.getContentPane().setLayout(null);
		
		JPanel panel = new JPanel(new BorderLayout());
		panel.setBorder(new LineBorder(new Color(0, 0, 0), 10));
		panel.setBounds(82, 169, 80, 80);
		frame.getContentPane().add(panel);
		
		JLabel label = new JLabel();
		panel.add(label, BorderLayout.CENTER);
		
		JPanel panel_1 = new JPanel();
		panel_1.setBorder(new LineBorder(new Color(0, 0, 0), 10));
		panel_1.setBounds(286, 169, 80, 80);
		frame.getContentPane().add(panel_1);
		panel_1.setLayout(new BorderLayout(0, 0));
		
		JLabel label_1 = new JLabel("");
		panel_1.add(label_1, BorderLayout.EAST);
		
		JPanel panel_2 = new JPanel();
		panel_2.setBorder(new LineBorder(new Color(0, 0, 0), 10));
		panel_2.setBounds(522, 169, 80, 80);
		frame.getContentPane().add(panel_2);
		panel_2.setLayout(new BorderLayout(0, 0));
		
		JLabel label_2 = new JLabel("");
		panel_2.add(label_2);
		
		JPanel panel_3 = new JPanel();
		panel_3.setBorder(new LineBorder(new Color(0, 0, 0), 10));
		panel_3.setBounds(782, 169, 80, 80);
		frame.getContentPane().add(panel_3);
		panel_3.setLayout(new BorderLayout(0, 0));
		
		JLabel label_3 = new JLabel("");
		panel_3.add(label_3);
		
		JPanel panel_4 = new JPanel();
		panel_4.setBorder(new LineBorder(new Color(0, 0, 0), 10));
		panel_4.setBounds(1032, 169, 80, 80);
		frame.getContentPane().add(panel_4);
		panel_4.setLayout(new BorderLayout(0, 0));
		
		JLabel label_4 = new JLabel("");
		panel_4.add(label_4);
		
		
		JPanel panel_5 = new JPanel();
		panel_5.setBorder(new LineBorder(new Color(0, 0, 0), 10));
		panel_5.setBounds(1270, 169, 80, 80);
		frame.getContentPane().add(panel_5);
		panel_5.setLayout(new BorderLayout(0, 0));
		
		JLabel label_5 = new JLabel("");
		panel_5.add(label_5);
		
		JLabel label_6 = new JLabel("");
		label_6.setBounds(82, 350, 92, 26);
		frame.getContentPane().add(label_6);
				
				
				JLabel label_7 = new JLabel("");
				label_7.setBounds(286, 350, 92, 26);
				frame.getContentPane().add(label_7);
				
				JLabel label_8 = new JLabel("");
				label_8.setBounds(522, 350, 92, 26);
				frame.getContentPane().add(label_8);
				
				JLabel label_9 = new JLabel("");
				label_9.setBounds(782, 350, 92, 26);
				frame.getContentPane().add(label_9);
				
				JLabel label_10 = new JLabel("");
				label_10.setBounds(1042, 350, 92, 26);
				frame.getContentPane().add(label_10);
		
				JLabel label_11 = new JLabel("");
				label_11.setBounds(1270, 350, 92, 26);
				frame.getContentPane().add(label_11);
				
		//Title of the Program
				JLabel lblPokemonTeamBuilder = new JLabel("POKEMON TEAM BUILDER");
				lblPokemonTeamBuilder.setFont(new Font("Comic Sans MS", Font.BOLD | Font.ITALIC, 60));
				lblPokemonTeamBuilder.setBackground(Color.BLUE);
				lblPokemonTeamBuilder.setForeground(Color.BLUE);
				lblPokemonTeamBuilder.setBounds(344, 33, 870, 76);
				frame.getContentPane().add(lblPokemonTeamBuilder);
		
		/***************Bringing the comboBoxes to Existence*****************/
		
		
		JComboBox comboBox_0 = new JComboBox();
		comboBox_0.setBounds(47, 297, 141, 32);
		comboBox_0.setModel(populate());
		comboBox_0.setRenderer(new ImagesTextRenderer());
	
		frame.getContentPane().add(comboBox_0);
		
		JComboBox comboBox_1 = new JComboBox();
		comboBox_1.setBounds(263, 297, 141, 32);
		comboBox_1.setModel(populate());
		comboBox_1.setRenderer(new ImagesTextRenderer());
		
		frame.getContentPane().add(comboBox_1);
		
		
		JComboBox comboBox_2 = new JComboBox();
		comboBox_2.setBounds(495, 297, 141, 32);
		comboBox_2.setModel(populate());
		comboBox_2.setRenderer(new ImagesTextRenderer());
		
		frame.getContentPane().add(comboBox_2);
		
		JComboBox comboBox_3 = new JComboBox();
		comboBox_3.setBounds(751, 297, 141, 32);
		comboBox_3.setModel(populate());
		comboBox_3.setRenderer(new ImagesTextRenderer());
		
		frame.getContentPane().add(comboBox_3);
		
		JComboBox comboBox_4 = new JComboBox();
		comboBox_4.setBounds(1010, 297, 141, 32);
		comboBox_4.setModel(populate());
		comboBox_4.setRenderer(new ImagesTextRenderer());
		
		frame.getContentPane().add(comboBox_4);
		
		JComboBox comboBox_5 = new JComboBox();
		comboBox_5.setBounds(1245, 297, 141, 32);
		comboBox_5.setModel(populate());
		comboBox_5.setRenderer(new ImagesTextRenderer());
		
		frame.getContentPane().add(comboBox_5);
		
		
		/*********** Events with actionListers for all the comboBoxes *******************/
		/**
		 * clicking on the options will display the Pokemon's larger in the the black box
		 */
		
		comboBox_0.addActionListener(new ActionListener() {
			
			@Override
			public void actionPerformed(ActionEvent e) {
				//getting large 
				//System.out.println("TESTING: ACTION PERFORMED!!!");
				int index = ((ImagesNText) comboBox_0.getSelectedItem()).getID();
			
				ImageIcon image = new ImageIcon("img/" +index+ "L.png");
				label.setIcon(image);
				panel.add(label, BorderLayout.CENTER);	
				label_6.setText(pokelist.get(index).getTypes());
				
				
			}
		});
		
		comboBox_1.addActionListener(new ActionListener() {
			
			@Override
			public void actionPerformed(ActionEvent e) {
				//getting large 
				//System.out.println("TESTING: ACTION PERFORMED!!!");
				int index = ((ImagesNText) comboBox_1.getSelectedItem()).getID();
			
				ImageIcon image = new ImageIcon("img/" +index+ "L.png");
				label_1.setIcon(image);
				panel_1.add(label_1, BorderLayout.CENTER);	
				label_7.setText(pokelist.get(index).getTypes());
				
			}
		});
		
		comboBox_2.addActionListener(new ActionListener() {
			
			@Override
			public void actionPerformed(ActionEvent e) {
				//getting large 
				//System.out.println("TESTING: ACTION PERFORMED!!!");
				int index = ((ImagesNText) comboBox_2.getSelectedItem()).getID();
				ImageIcon image = new ImageIcon("img/" +index+ "L.png");
				label_2.setIcon(image);
				panel_2.add(label_2, BorderLayout.CENTER);	
				label_8.setText(pokelist.get(index).getTypes());
				
			}
		});
		
		comboBox_3.addActionListener(new ActionListener() {
			
			@Override
			public void actionPerformed(ActionEvent e) {
				//getting large 
				//System.out.println("TESTING: ACTION PERFORMED!!!");
				int index = ((ImagesNText) comboBox_3.getSelectedItem()).getID();
				ImageIcon image = new ImageIcon("img/" +index+ "L.png");
				label_3.setIcon(image);
				panel_3.add(label_3, BorderLayout.CENTER);
				label_9.setText(pokelist.get(index).getTypes());
				
			}
		});
		
		comboBox_4.addActionListener(new ActionListener() {
			
			@Override
			public void actionPerformed(ActionEvent e) {
				//getting large 
				//System.out.println("TESTING: ACTION PERFORMED!!!");
				int index = ((ImagesNText) comboBox_4.getSelectedItem()).getID();
				ImageIcon image = new ImageIcon("img/" +index+ "L.png");
				label_4.setIcon(image);
				panel_4.add(label_4, BorderLayout.CENTER);	
				label_10.setText(pokelist.get(index).getTypes());
				
			}
		});
		
		comboBox_5.addActionListener(new ActionListener() {
			
			@Override
			public void actionPerformed(ActionEvent e) {
				//getting large 
				//System.out.println("TESTING: ACTION PERFORMED!!!");
				int index = ((ImagesNText) comboBox_5.getSelectedItem()).getID();
				ImageIcon image = new ImageIcon("img/" +index+ "L.png");
				label_5.setIcon(image);
				panel_5.add(label_5, BorderLayout.CENTER);	
				label_11.setText(pokelist.get(index).getTypes());
				
			}
		});
		
		
		
		//Button that will make the best team with the inputs already made if any
		
		JButton btnMakeBestTeam = new JButton("Make Best Team");
		btnMakeBestTeam.addActionListener(new ActionListener() {
			public void actionPerformed(ActionEvent e) {
				MyTeam.fillTeam();
				comboBox_0.setSelectedIndex(MyTeam.team.get(0).getID());
				comboBox_1.setSelectedIndex(MyTeam.team.get(1).getID());
				comboBox_2.setSelectedIndex(MyTeam.team.get(2).getID());
				comboBox_3.setSelectedIndex(MyTeam.team.get(3).getID());
				comboBox_4.setSelectedIndex(MyTeam.team.get(4).getID());
				comboBox_5.setSelectedIndex(MyTeam.team.get(5).getID());
			}
		});
		btnMakeBestTeam.setBounds(495, 527, 141, 35);
		frame.getContentPane().add(btnMakeBestTeam);
		
		
		
		/*******************************Team Lock**************************/
		/*Makes its impossible to surpass the set limit                   */
		/*that PokeTeam has and can't add "select" as a pokemon           */
		
		JButton lockTeam = new JButton("LOCK IN");
		lockTeam.addActionListener(new ActionListener() {
			public void actionPerformed(ActionEvent arg0) {
				int index = ((ImagesNText) comboBox_0.getSelectedItem()).getID();
				if(index ==0){
					JOptionPane.showMessageDialog(null, message);
					index= 1;
				}
				//System.out.println(index);
				else{
					MyTeam.addPlayer(pokelist.get(index));
					comboBox_0.setEnabled(false);
					lockTeam.setEnabled(false);
				}
			}
			});
		lockTeam.setBounds(47, 443, 141, 35);
		frame.getContentPane().add(lockTeam);
		
		
		JButton lockTeam1 = new JButton("LOCK IN");
		lockTeam1.addActionListener(new ActionListener() {
			public void actionPerformed(ActionEvent arg0) {
				int index = ((ImagesNText) comboBox_1.getSelectedItem()).getID();
				if(index ==0){
					JOptionPane.showMessageDialog(null, message);
					index= 1;
				}
				else{
					MyTeam.addPlayer(pokelist.get(index));
					comboBox_1.setEnabled(false);
					lockTeam1.setEnabled(false);
				}
			}
			});
		lockTeam1.setBounds(263, 443, 141, 35);
		frame.getContentPane().add(lockTeam1);
		
		
		JButton lockTeam2 = new JButton("LOCK IN");
		lockTeam2.addActionListener(new ActionListener() {
			public void actionPerformed(ActionEvent arg0) {
				int index = ((ImagesNText) comboBox_2.getSelectedItem()).getID();
				if(index ==0){
					JOptionPane.showMessageDialog(null, message);
					index= 1;
				}
				else{
					MyTeam.addPlayer(pokelist.get(index));
					comboBox_2.setEnabled(false);
					lockTeam2.setEnabled(false);
				}
			}
			});
		lockTeam2.setBounds(495, 443, 141, 35);
		frame.getContentPane().add(lockTeam2);
		
		JButton lockTeam3 = new JButton("LOCK IN");
		lockTeam3.addActionListener(new ActionListener() {
			public void actionPerformed(ActionEvent arg0) {
				int index = ((ImagesNText) comboBox_3.getSelectedItem()).getID();
				if(index ==0){
					JOptionPane.showMessageDialog(null, message);
					index= 1;
				}
				else{
					MyTeam.addPlayer(pokelist.get(index));
					comboBox_3.setEnabled(false);
					lockTeam3.setEnabled(false);
				}
			}
			});
		lockTeam3.setBounds(751, 443, 141, 35);
		frame.getContentPane().add(lockTeam3);
		
		JButton lockTeam4 = new JButton("LOCK IN");
		lockTeam4.addActionListener(new ActionListener() {
			public void actionPerformed(ActionEvent arg0) {
				int index = ((ImagesNText) comboBox_4.getSelectedItem()).getID();
				if(index ==0){
					JOptionPane.showMessageDialog(null, message);
					index= 1;
				}
				else{
					MyTeam.addPlayer(pokelist.get(index));
					comboBox_4.setEnabled(false);
					lockTeam4.setEnabled(false);
				}
			}
			});
		lockTeam4.setBounds(1010, 443, 141, 35);
		frame.getContentPane().add(lockTeam4);
		
		JButton lockTeam5 = new JButton("LOCK IN");
		lockTeam5.addActionListener(new ActionListener() {
			public void actionPerformed(ActionEvent arg0) {
				int index = ((ImagesNText) comboBox_5.getSelectedItem()).getID();
				if(index ==0){
					JOptionPane.showMessageDialog(null, message);
					index= 1;
				}
				else{
					MyTeam.addPlayer(pokelist.get(index));
					comboBox_5.setEnabled(false);
					lockTeam5.setEnabled(false);
				}
			}
			});
		lockTeam5.setBounds(1245, 443, 141, 35);
		frame.getContentPane().add(lockTeam5);
		
		/****************************RESET******************************/
		/* Clears all objects in MyTeam and  */
		/* unlocks all the buttons so user  */
		/*         can make a new team     */
		
		JButton resetButton = new JButton("Reset");
		resetButton.addActionListener(new ActionListener() {
			public void actionPerformed(ActionEvent arg0) {
				MyTeam.team.clear();
				comboBox_0.setEnabled(true);
				lockTeam.setEnabled(true);
				comboBox_1.setEnabled(true);
				lockTeam1.setEnabled(true);
				comboBox_2.setEnabled(true);
				lockTeam2.setEnabled(true);
				comboBox_3.setEnabled(true);
				lockTeam3.setEnabled(true);
				comboBox_4.setEnabled(true);
				lockTeam4.setEnabled(true);
				comboBox_5.setEnabled(true);
				lockTeam5.setEnabled(true);	
				comboBox_0.setSelectedIndex(0);
				comboBox_1.setSelectedIndex(0);
				comboBox_2.setSelectedIndex(0);
				comboBox_3.setSelectedIndex(0);
				comboBox_4.setSelectedIndex(0);
				comboBox_5.setSelectedIndex(0);
			}
		});
		resetButton.setBounds(751, 527, 141, 35);
		frame.getContentPane().add(resetButton);
	}
			
	//Imports all the Pokemon to the ArrayList
	private void pokepop() {
		try {
			//PrintWriter pw = new PrintWriter("Here.dat");
			//pw.close();		
			Scanner ri = new Scanner(new FileInputStream("PokeData.txt"));
			
			Pokemon mon;
			for(int i =0; i <152; i++){
				mon = new Pokemon();
				mon.setID(ri.nextInt());
				mon.setName(ri.next());
				mon.setTypes(ri.next(), ri.next());
				mon.setStyle(ri.next().charAt(0));
				mon.setTier(ri.next());
				//System.out.println(mon.getID());
				//System.out.println(mon.getName());
				//System.out.println(mon.getTypes()); 
				//System.out.println(mon.getStyle());
				//System.out.println(mon.getTier());
				pokelist.add(mon);
			}
			
		//	System.out.println("all pokemon added to array");
			
		} catch (FileNotFoundException e) {
			e.printStackTrace();
		}
	}

	//Populates the ComboBoxes with the Pokemon and sprites
	private DefaultComboBoxModel populate(){
		DefaultComboBoxModel dm = new DefaultComboBoxModel();
		for(int i =0; i <pokelist.size(); i++){
		dm.addElement(new ImagesNText(i, new ImageIcon("img/" +i+ "s.png"), pokelist.get(i).getName()));
		}
		return dm;
	}
	
	//Helps render the Pokemons' sprites and names in the ComboBox
	private class ImagesTextRenderer extends JLabel implements ListCellRenderer
	{
		@Override
		public Component getListCellRendererComponent(JList list, Object val,
				int index, boolean selected, boolean focused){
			
			//get Values
			ImagesNText it = (ImagesNText)val;
			
			//Set values
			setIcon(it.getImg());
			setText(it.getName());
			
			if(selected)
			{
				setBackground(list.getSelectionBackground());
				setForeground(list.getSelectionForeground());
			}else
			{
				setBackground(list.getBackground());
				setForeground(list.getForeground());
			}
			
			
			return this;
		}
		}
	
	//This help contain the pokemons' ID, sprite, and name for the ComboBox
	private class ImagesNText{
		private int id;
		private Icon img;
		private String name;
		
		public ImagesNText(int id, Icon img, String name)
		{
			this.img=img;
			this.name=name;
			this.id=id;
		}

		public Icon getImg() {
			return img;
		}

		public void setImg(Icon img) {
			this.img = img;
		}

		public String getName() {
			return name;
		}

		public void setName(String name) {
			this.name = name;
		}
		
		public int getID(){
			return id;
		}
		public void setID(int id){
			this.id= id;
		}
		
}
}
`,o=`package edu.miracosta.cs113;

import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;
import java.util.Set;
import java.util.List;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;

/**
 * TypeRatioGenerator
 * <p>
 * This class holds type data, according to the following chart: https://pokemondb.net/type
 * <p>
 * This class is used in order to drive the recommendation engine. The primary function
 * of the 
 * 
 * Post-Condition: There must be a file titled "pokeTypeWeaknessChart.txt"
 * that stores doubles in rows and columns according to the source matrix
 * from the link >> https://pokemondb.net/type  
 * The file must have the double values delimited by a single space, and a 
 * line break when a new row begins. There should be no headers and no other
 * punctuation other than the punctuation in the double values. There should
 * be a total of 18 rows and 18 columns, forming a 18x18 matrix.
 */
public class TypeRatioGenerator {
	
	/** Pokemon TYPE integer constants - correspond to columns and rows in matrix */
    public final int NORMAL = 0;
    public final int FIRE = 1;
    public final int WATER = 2;
    public final int ELECTRIC = 3;
    public final int GRASS = 4;
    public final int ICE = 5;
    public final int FIGHTING = 6;
    public final int POISON = 7;
    public final int GROUND = 8;
    public final int FLYING = 9;
    public final int PSYCHIC = 10;
    public final int BUG = 11;
    public final int ROCK = 12;
    public final int GHOST = 13;
    public final int DRAGON = 14;
    public final int DARK = 15;
    public final int STEEL = 16;
    public final int FAIRY = 17;

    // if FAIRY type is added, set this number to 18. 
    private final int NUM_OF_TYPES = 18;
    
    // weaknessRatings and attackRatings store average type advantage per type (in int form)
    private Map<Integer, Double> weaknessRatings = new HashMap<Integer, Double>();
    private Map<Integer, Double> attackRatings = new HashMap<Integer, Double>();
    
    // this table is the primary data structure for the TypeRatioGenerator, it holds all the source data
    private Map<ArrayList<Integer>, Double> masterMatrix = new HashMap<ArrayList<Integer>, Double>();

    /** Simple Tester for the TypeRatioGenerator class. */
    public static void main(String[] args) { 
    	TypeRatioGenerator test = new TypeRatioGenerator();
    	
    	// refer to link at class header to verify ATK ratios are correct for given types (row)
    	List<Double> normalRatiosATK = test.getAttackRatiosForType(test.NORMAL);
    	List<Double> fireRatiosATK = test.getAttackRatiosForType(test.FIRE);
    	List<Double> waterRatiosATK = test.getAttackRatiosForType(test.WATER);
    	
    	// refer to link at class header to verify DEF ratios are correct for given types (column)
    	List<Double> normalRatiosDEF = test.getDefenseRatiosForType(test.NORMAL);
    	List<Double> fireRatiosDEF = test.getDefenseRatiosForType(test.FIRE);
    	List<Double> waterRatiosDEF = test.getDefenseRatiosForType(test.WATER);
    	
    	// testing results of getAttackRatiosForType
    	System.out.println("Printing Normal, Fire, and Water ATTACK Ratios.");
    	System.out.println(normalRatiosATK);
    	System.out.println(fireRatiosATK);
    	System.out.println(waterRatiosATK);
    	
    	// testing results of getDefenseRatiosForType
    	System.out.println("\\nPrinting Normal, Fire, and Water DEFENSE Ratios.");
    	System.out.println(normalRatiosDEF);
    	System.out.println(fireRatiosDEF);
    	System.out.println(waterRatiosDEF);
    	
    	// testing results of getBestDefenseType
    	System.out.println("\\nBest defense type is: " + test.getBestDefenseType());
    	
    	/**
    	 * When testing the default SuggestionQueue of best types currently, 
    	 * there is a bug in the timing for when System.err displays 
    	 * the Type:Ratio listing. 
    	 * 
    	 * The first System.err within test statements
    	 * below is for the default defensive types, result will be all the 
    	 * types from least to greatest, to verify the correct ordering of final output.
    	 */
    	System.out.println("\\nDefault order of best defensive types:");
    	ArrayDeque<String> testDefault = test.getDefaultBestDefTypes();
    	System.out.println(testDefault);
    	
    	// testing the SuggestionQueue method with a limited number of types
    	ArrayList<String> testWithSomeTypes = new ArrayList<String>();
    	testWithSomeTypes.add("Fire");
    	testWithSomeTypes.add("Water");
    	testWithSomeTypes.add("Steel");
    	testWithSomeTypes.add("Fairy");
    	testWithSomeTypes.add("Ghost");
    	testWithSomeTypes.add("Electric");
    	testWithSomeTypes.add("Poison");
    	
    	// printing TypeSuggestionQueue result with type exclusions passed.
    	System.out.println("\\nOrder of best defensive types with exceptions passed as parameters:");
    	ArrayDeque<String> testWithArgs = test.getTypeSuggestionQueue(testWithSomeTypes);
    	System.out.println(testWithArgs);
    }
    
    /**
     * Default Constructor for TypeRatioGenerator object. This loads the data structure
     * instance variables stored in the TypeRatioGenerator object.
     * 
     * Precondition: This object MUST be accompanied by the poke-type text file, with 
     * requirements stipulated in the header of the class. 
     */
    public TypeRatioGenerator() {
    	// coordinates of master matrix, 18 x 18 = 324 unique coordinates
        ArrayList<Integer> coordinates;
        // ratio at a given coordinate
        double ratio;
        
        // instance variables for file IO.
        String line;
        String[] lineTokens = new String[18];
        try {
        	Scanner typeFile = new Scanner(new FileInputStream("pokeTypeWeaknessChart.txt"));
        	
            for (int i = 0; typeFile.hasNextLine(); i++) {
            	line = typeFile.nextLine();
            	lineTokens = line.split(" ");
            	
            	coordinates = new ArrayList<Integer>();
            	coordinates.add(i);
            	
            	// loading coordinates and corresponding doubles into matrix.
            	for (int j = 0; j < lineTokens.length; j++) {
            		coordinates.add(j);
            		ratio = Double.parseDouble(lineTokens[j]);
            		masterMatrix.put(coordinates, ratio);
            		coordinates = new ArrayList<Integer>();
            		coordinates.add(i);
            	}
            }
            typeFile.close();
            
            // filling ratio data for each type. higher ATK is good, lower DEF is good.
            ArrayList<Double> resistanceRatios;
            ArrayList<Double> atkRatios;
            for (int i = 0; i < this.getNumOfTypes(); i++) {
            	resistanceRatios = this.getDefenseRatiosForType(i);
            	atkRatios = this.getAttackRatiosForType(i);
            	weaknessRatings.put(i, this.getAvgRatio(resistanceRatios)); 
            	attackRatings.put(i, this.getAvgRatio(atkRatios));
            }
        } catch (FileNotFoundException e) {
        	System.err.println("typeChart file was not found");
        	throw new IllegalStateException();
        }
    }
    
    /**
     * getNumOfTypes
     * <p>
     * Gets the number of types the program is set to process.
     * @return 
     * 		Number of types the class is set to process
     */
    public int getNumOfTypes() {
    	return NUM_OF_TYPES;
    }
    
    /**
     * getDefenseRating 
     * <p>
     * Returns the average resistance ratio for a given type
     * @param type
     * 		- Type in integer format
     * @return 
     * 		the weakness ratings for a given type
     */
    public double getDefenseRating(int type) {
    	return weaknessRatings.get(type);
    }
    
    /**
     * getAttackRating
     * <p>
     * Returns the average attack ratio for a given type
     * @param type
     * 		- Type in integer format
     * @return
     * 		the attack ratio for a given type
     */
    public double getAttackRating(int type) {
    	return attackRatings.get(type);
    }
    
    /**
     * getAvgRatio
     * <p>
     * Calculates the average ratio for a given list of ratios.
     * @param ratios
     * 		- list of ratios (can be either attack or defense)
     * @return
     * 		the average ratio represented as a double
     */
    public double getAvgRatio(ArrayList<Double> ratios) {
    	double sum = 0.0;
    	for(Double ratio : ratios) {
    		sum += ratio;
    	}
    	double average = sum / ratios.size();
    	return average;
    }
    
    /**
     * getDefaultBestDefTypes
     * <p>
     * This method will provide an ordered Deque that can be used to poll
     * best types for a PokeTeam. It uses a variety of methods in order to 
     * calculate an overall type advantage ratio. The first elements of the 
     * Queue are the BEST additions to the team, whereas the last elements
     * of the Queue are the WORST additions to the team.
     * <p>
     * Precondition: This method should only be used with an assumption that
     * no other types currently exists in a poketeam. If the team already has
     * types of pokemon in their PokeTeam, use the getTypeSuggestionQueue(ArrayList<String>)
     * method with a list of all types currently in your PokeTeam of interest.
     *  
     * @return
     * 		An ArrayDeque Data structure that is ordered from best type to worst type
     * 		in terms of type resistances.
     */
    public ArrayDeque<String> getDefaultBestDefTypes() {
    	// adding all types to the list
    	ArrayList<String> allTypes = new ArrayList<String>();
    	for (int i = 0; i < this.NUM_OF_TYPES; i++) {
    		allTypes.add(this.getTypeString(i));
    	}
    	// null is passed to represent no type exceptions
    	ArrayDeque<String> defaultSuggest = this.getTypeSuggestionQueue(null);
    	return defaultSuggest;
    }
    
    /**
     * getTypeSuggestionQueue
     * <p>
     * Uses several helper methods in order to provide an ordered
     * queue of types. The first elements in the queue will be the
     * BEST types to add to the team based on DEF ratios. The end 
     * of the queue will conversely be the WORST.
     * @param types
     * 		- types already existing in a given team
     * @return
     * 		a ORDERED Queue (i.e., Deque) of types that has best -> worst order
     */
    public ArrayDeque<String> getTypeSuggestionQueue(ArrayList<String> types) {
    	ArrayList<String> typesLeft = new ArrayList<String>();
    	for (int i = 0; i < this.NUM_OF_TYPES; i++) {
    		typesLeft.add(this.getTypeString(i));
    	}
    	// removing types already in party - null signals none to remove
    	if (types != null) {
	    	for (String type : types) {
	    		typesLeft.remove(type);
	    	}
    	}
    	
    	HashMap<String, Double> ratios = this.createDefRatioTable(typesLeft);
    	ArrayList<TypeEntry> typeRatioArray = this.getTypeRatioList(ratios);
    	ArrayDeque<String> suggestionQueue = this.sortEntriesToQueue(typeRatioArray);
    	
    	return suggestionQueue;
    }
    
    //type --> Ratio table for defense values
    /**
     * createDefRatioTable
     * <p>
     * Creates a mapping between types and their average DEF ratio.
     * @param types
     * 		- types KEYS used to generate the map
     * @return
     * 		a hashtable of String keys and Double values, representing a type:ratio relationship
     */
    private HashMap<String, Double> createDefRatioTable(ArrayList<String> types) {
    	HashMap<String, Double> ratios = new HashMap<String, Double>();
    	
    	// if no types passed
    	if (types == null) {
    		return null;
    	}
    	
    	for (String type : types) {
    		ratios.put(type, this.getDefenseRating(this.getTypeInt(type)));
    	}
    	return ratios;
    }
    
    
    /**
     * getTypeRatioList
     * <p>
     * Helper method that returns a list of TypeEntry objects that can then be sorted.
     * @param ratioTable
     * 		- hashtable of types and corresponding ratios to be sorted.
     * @return
     * 		List of TypeEntry objects that can be sorted
     */
	private ArrayList<TypeEntry> getTypeRatioList(HashMap<String, Double> ratioTable) {
    	Set<Map.Entry<String, Double>> typeSet = ratioTable.entrySet();	
    	ArrayList<TypeEntry> typeRatioList = new ArrayList<TypeEntry>();
    	
    	for (Map.Entry<String, Double> entry : typeSet) {
    		typeRatioList.add(new TypeEntry(entry.getKey(), entry.getValue()));
    	}
    	return typeRatioList;
    }
    
    /**
     * sortEntriesToQueue
     * <p>
     * Returns Queue that has FIFO order of best types. This method is a helper method 
     * to break the suggestion algorithm into parts.
     * <p>
     * @param typeRatioArray
     * 		Input an array of TypeEntry objects that has a type, and its associated defense ratio
     * @return
     * 		A sorted Queue of types from best to worst that can be used for suggestion purposes.
     */
    @SuppressWarnings("unchecked")
	private ArrayDeque<String> sortEntriesToQueue(ArrayList<TypeEntry> typeRatioList) {
    	// sort the arrayList from Best -> Worst type (lowest weakness ratio --> highest weakness ratio)
    	Collections.sort(typeRatioList);
    	
    	// used for testing purposes to see if the sort is working correctly
    	// System.err.println(typeRatioList);
    	
    	ArrayDeque<String> typeQueue = new ArrayDeque<String>();
    	for (TypeEntry e : typeRatioList) {
    		typeQueue.offer(e.getType());
    	}
    	return typeQueue;
    }
    
    /**
     * getDefenseRatiosForType
     * <p>
     * This method will take a type as a parameter, and will return the defense
     * (i.e., the resistance ratio [lower the better]). Primary algorithm
     * is in the getDefenseRatiosForType(int typeConstant) method.
     * @param type
     * 		- a Pokemon type in String format
     * @return
     * 		an ArrayList of all the resistance ratios of a given type against the other types
     */
    public ArrayList<Double> getDefenseRatiosForType(String type) {
    	int typeInt = this.getTypeInt(type);
    	return getDefenseRatiosForType(typeInt);
    }
    
    /**
     * getDefenseRatiosForType(int parameter)
     * <p>
     * This method will take a type as a parameter, and will return the defense
     * (i.e., the resistance ratio [lower the better]). Invalid type integers
     * will result in an exception being thrown.
     * @param typeConstant
     * 		- a Pokemon type in integer format (String method also exists as helper)
     * @return
     * 		- an ArrayList of all the resistance ratios of a given type against the other types
     * @throws IllegalArgumentException
     * 		- If an invalid type is input as a parameter
     */
    public ArrayList<Double> getDefenseRatiosForType(int typeConstant) throws IllegalArgumentException {
    	// if invalid type
        if (typeConstant < 0 || typeConstant > 17) {
        	throw new IllegalArgumentException();
        }
        
        List<Integer> reference = new ArrayList<Integer>();
        ArrayList<Double> typeRatios = new ArrayList<Double>();
        
        for (int i = 0; i < NUM_OF_TYPES; i++) {
        	if (i == 0) {
        		//dummy value to be replaced by loop to avoid NullPointer on first iteration
        		reference.add(null); 
                reference.add(typeConstant);
        	}
        	reference.set(0, i);
        	typeRatios.add(masterMatrix.get(reference));
        }
        return typeRatios;
    }
    
    /**
     * getAttackRatiosForType
     * <p>
     * This method will take a type as a parameter, and will return the attack
     * (i.e., the offense ratio [higher the better]). Primary algorithm
     * is in the getAttackRatiosForType(int typeConstant) method.
     * @param type
     * 		- a Pokemon type in String format
     * @return
     * 		an ArrayList of all the attack ratios of a given type against the other types
     */
    public ArrayList<Double> getAttackRatiosForType(String type) {
    	int typeInt = this.getTypeInt(type);
    	return getAttackRatiosForType(typeInt);
    }
    
    /**
     * getAttackRatiosForType(int parameter)
     * <p>
     * This method will take a type as a parameter, and will return the attack
     * (the higher the better]). Invalid type integers will result in an exception being thrown.
     * @param typeConstant
     * 		- a Pokemon type in integer format (String method also exists as helper)
     * @return
     * 		- an ArrayList of all the resistance ratios of a given type against the other types
     * @throws IllegalArgumentException
     * 		If an invalid type is input as a parameter
     */
    public ArrayList<Double> getAttackRatiosForType(int typeConstant) {
        // if invalid type
        if (typeConstant < 0 || typeConstant > 17) {
        	throw new IllegalArgumentException();
        }
        
        List<Integer> reference = new ArrayList<Integer>();
        ArrayList<Double> typeRatios = new ArrayList<Double>();
        
        for (int i = 0; i < NUM_OF_TYPES; i++) {
        	if (i == 0) {
        		//dummy value to be replaced by loop to avoid NullPointer on first iteration
        		reference.add(typeConstant);
        		reference.add(null); 
        	}
        	reference.set(1, i);
        	typeRatios.add(masterMatrix.get(reference));
        }
        return typeRatios;
    }
    
    
    /**
     * getBestDefenseType
     * <p>
     * Method that will return the best defense type based off the type
     * resistance ratios. This is a flexible method that will work no matter
     * what types are allowed into the program (if different pokemon generations
     * would like to be implemented.
     * @return
     * 		a TypeEntry object that contains the best type and its corresponding resistance ratio.
     */
    public TypeEntry getBestDefenseType() {
    	ArrayList<Double> defAvgRatio = new ArrayList<Double>();
    	ArrayList<Double> defRatioForSingleType;
    	for(int i = 0; i < this.getNumOfTypes(); i++) {
    		defRatioForSingleType = this.getDefenseRatiosForType(i);
    		defAvgRatio.add(this.getAvgRatio(defRatioForSingleType));
    	}
    	// it is possible to have a tie for best type, in which case the first occurence is stored
    	Double min = Collections.min(defAvgRatio);
    	String bestType = this.getTypeString(defAvgRatio.indexOf(min));
    	
    	TypeEntry bestTypeEntry = new TypeEntry(bestType, min);
    	
    	return bestTypeEntry;
    }
    
    /**
     * getTypeString
     * <p>
     * Simple method to convert an integer value to its corresponding String type.
     * @param typeInt
     * 		- type in integer notation that needs to be converted.
     * @return
     * 		a String representation of the integer passed to the method.
     * @throws IllegalArgumentException
     * 		if an invalid integer is passed to the method.
     */
    public String getTypeString(int typeInt) throws IllegalArgumentException {
    	
    	String typeString;
    	
    	switch(typeInt) {
	        case(0):
	        	typeString = "Normal";
	            break;
	        case(1):
	        	typeString = "Fire";
	            break;
	        case(2):
	        	typeString = "Water";
	            break;
	        case(3):
	        	typeString = "Electric";
	            break;
	        case(4):
	        	typeString = "Grass";
	            break;
	        case(5):
	        	typeString = "Ice";
	            break;
	        case(6):
	        	typeString = "Fighting";
	            break;
	        case(7):
	        	typeString = "Poison";
	            break;
	        case(8):
	        	typeString = "Ground";
	            break;
	        case(9):
	        	typeString = "Flying";
	            break;
	        case(10):
	        	typeString = "Psychic";
	            break;
	        case(11):
	        	typeString = "Bug";
	            break;
	        case(12):
	        	typeString = "Rock";
	            break;
	        case(13):
	        	typeString = "Ghost";
	            break;
	        case(14):
	        	typeString = "Dragon";
	            break;
	        case(15):
	            typeString = "Dark";
	            break;
	        case(16):
	            typeString = "Steel";
	            break;
	        case(17):
	        	typeString = "Fairy";
	        	break;
	        default:
	            typeString = "NOT A VALID TYPE";
	            throw new IllegalArgumentException();
    	}
    	return typeString;
    }

    /**
     * getTypeInt
     * <p>
     * Simple method to retrieve a int notation of a type from its String notation.
     * @param type
     * 		- type in String notation
     * @return
     * 		- integer value of type
     * @throws IllegalArgumentException
     * 		if an invalid String type is passed as a parameter
     */
    public int getTypeInt(String type) throws IllegalArgumentException {
        // removing case sensitivity
        type = type.toLowerCase();
        // removing all spaces, numbers, and special characters from the input string
        type = type.replaceAll("\\\\P{L}", "");

        int typeInt;

        switch(type) {
            case("normal"):
                typeInt = NORMAL;
                break;
            case("fire"):
                typeInt = FIRE;
                break;
            case("water"):
                typeInt = WATER;
                break;
            case("electric"):
                typeInt = ELECTRIC;
                break;
            case("grass"):
                typeInt = GRASS;
                break;
            case("ice"):
                typeInt = ICE;
                break;
            case("fighting"):
                typeInt = FIGHTING;
                break;
            case("poison"):
                typeInt = POISON;
                break;
            case("ground"):
                typeInt = GROUND;
                break;
            case("flying"):
                typeInt = FLYING;
                break;
            case("psychic"):
                typeInt = PSYCHIC;
                break;
            case("bug"):
                typeInt = BUG;
                break;
            case("rock"):
                typeInt = ROCK;
                break;
            case("ghost"):
                typeInt = GHOST;
                break;
            case("dragon"):
                typeInt = DRAGON;
                break;
            case("dark"):
                typeInt = DARK;
                break;
            case("steel"):
                typeInt = STEEL;
                break;
            case("fairy"):
            	typeInt = FAIRY;
            	break;
            default:
                typeInt = -1;
                throw new IllegalArgumentException();
        }

        return typeInt;
    }
    
    /**
     * TypeEntry
     * <p>
     * Inner class that is used to avoid Java generic type compiler errors.
     * <p>
     * The class is meant to be a simple Entry object storing two variables,
     * String representing a pokemon type, and its corresponding DEF ratio.
     */
    @SuppressWarnings("rawtypes") // for Comparable
	private class TypeEntry implements Comparable {
    	
    	/** Instance Variable */
    	private String type;
    	private double ratio;
    	
    	/**
    	 * toString
    	 * <p>
    	 * Standard toString method that prints a formatted ratio.
    	 */
    	public String toString() {
    		String entry = String.format("(Type: %s, Ratio: %.2f)", type, ratio);
    		return entry;
    	}
    	
    	/**
    	 * Constructor for TypeEntry object.
    	 * <p>
    	 * Precondition: no default constructor should be used.
    	 * @param inType
    	 * 		- type in String notation
    	 * @param inRatio
    	 * 		- average DEF ratio in double notation
    	 */
    	public TypeEntry(String inType, double inRatio) {
    		this.setType(inType);
    		this.setRatio(inRatio);
    	}
    	
    	/**
    	 * compareTo
    	 * <p>
    	 * The compareTo method for a TypeEntry object
    	 * treats the double value as the comparable value.
    	 * <p>
    	 * This is used in order to rank types from best to worst.
    	 * @param obj
    	 * 		- other TypeEntry to compare with
    	 * @return
    	 * 		- 1 if this ratio is bigger, 0 if equal, -1 if this ratio is smaller
    	 */
    	@Override
    	public int compareTo(Object obj) {
    		if (!(obj instanceof TypeEntry)) {
    			throw new IllegalStateException("Comparing invalid type");
    		}
    		
    		TypeEntry other = (TypeEntry) obj;
    		
    		if (other.getRatio() > this.ratio) {
    			return -1;
    		} else if (other.getRatio() == this.ratio) {
    			return 0;
    		} else {
    			return 1;
    		}
    		
    	}
    	
    	/** Getter for ratio */
		public double getRatio() {
			return ratio;
		}
		
		/** Setter for ratio @param ratio - ratio to overwrite with */
		public void setRatio(double ratio) {
			this.ratio = ratio;
		}

		/** Getter for type */
		public String getType() {
			return type;
		}
		
		/** Getter for type @param type - type to overwrite with */
		public void setType(String type) {
			this.type = type;
		}
		
		/**
		 * equals
		 * <p>
		 * Standard equals method.
		 * @param obj
		 * 		- other object to compare this object with
		 * @return
		 * 		- true if other is the same object as this one, otherwise false.
		 */
		@Override
		public boolean equals(Object other) {
			if (!(other instanceof TypeEntry)) {
				return false;
			}
			
			TypeEntry otherEntry = (TypeEntry) other;
			
			return otherEntry.getRatio() == this.ratio
					&& otherEntry.getType().equals(this.type);
		}
    }
}
`,s=`000	Select		null	null	S	LC
001 Bulbasuar 	Grass 	Poison	S	LC
002 Ivysaur 	Grass 	Poison	S	LC
003 Venusuar 	Grass 	Poison	S	UU
004 Charmander 	Fire 	null 	O	LC
005 Charmeleon 	Fire 	null	O	LC
006 Charizard 	Fire 	Flying	O	UU
007 Squirtle 	Water 	null	D	LC
008 Wartortle 	Water 	null	D	LC
009 Blastoise 	Water 	null	D	UU
010 Caterpie 	Bug 	null	S	UU
011 Metapod 	Bug 	null	D	LC
012 Butterfree 	Bug 	Flying	S	UU
013 Weedle 		Bug 	Poison	S	LC
014 Kakuna 		Bug 	Poison	D	LC	
015 Beedrill 	Bug 	Poison	O	UU
016 Pidgey 		Flying 	Normal	S	LC
017 Pigeotto 	Flying 	Normal	S	LC
018 Pidgeot 	Flying 	Normal	S	UU
019 Rattata 	Normal 	null	S	LC
020 Raticate 	Normal 	null	O	UU
021 Spearow 	Flying 	Normal	O	LC
022 Fearow 		Flying 	Normal	O	UU
023 Ekans 		Poison 	null	A	LC
024 Arbok 		Poison 	null	A	UU
025 Pikachu 	Electric null	S	LC
026 Raichu		Electric null	A	UU
027 Sandshrew	Ground	null	D	LC
028 Sandslash	Ground	null	D	UU
029 Nidoran(F)	Poison	null	D	LC
030 Nidorina	Poison	null	S	LC
031 Nidoqueen	Poison	Ground	A	UU
032 Nidoran(M)	Poison	null	A	LC
033 Nidorino	Poison	null	A	LC
034 Nidoking	Poison	Ground	A	UU
035 Clefairy	Fairy	null	S	LC
036 Clefable	Fairy	null	S	UU
037 Vulpix		Fire	null	S	LC
038 Ninetales	Fire	null	S	UU
039 Jigglypuff	Normal	Fairy	S	LC
040 Wigglytuf	Normal	Fairy	A	UU
041 Zubat		Flying	Poison	A	LC
042 Golbat		Flying	Poison	A	UU
043 Oddish		Grass	Poison	S	LC
044 Gloom		Grass	Poison	A	LC
045 Vileplume	Grass	Poison	A	UU
046 Paras		Bug	Grass		A	LC
047 Parasect	Bug	Grass		A	UU
048 Venonat		Bug	Poison		S	LC
049 Venomoth	Bug	Poison		A	UU
050 Diglett		Ground	null	D	LC
051 Dugtrio		Ground	null	D	UU
052 Meowth		Normal	null	D	LC
053 Persian		Normal	null	D	UU
054 Psyduck		Water	null	S	LC
055 Golduck		Water	null	S	UU
056 Mankey		Fighting null	A	LC
057 Primeape	Fighting null	A	UU
058 Growlithe	Fire	null	A	LC
059 Arcanine	Fire	null	A	UU
060 Poliwag		Water	null	A	LC
061 Poliwhirl	Water	null	S	LC
062 Poliwrath	Fighting Water	A	UU
063 Abra		Psychic	null	A	LC
064 Kadabra		Psychic	null	A	UU
065 Alakazam	Psychic	null	A	OU
066 Machop		Fighting null	A	LC
067 Machoke		Fighting null	A	LC
068 Machamp		Fighting null	A	UU
069 Bellsprout	Grass	Poison	A	LC
070 Weepinbell	Grass	Poison	A	LC
071 Victreebel	Grass	Poison	A	UU
072 Tentacool	Water	Poison	D	LC
073 Tentacruel	Water	Poison	D	UU
074 Geodude		Ground	Rock	D	LC
075 Graveler	Ground	Rock	D	UU
076 Golem		Ground	Rock	D	OU
077 Ponyta		Fire	null	A	LC
078 Rapidash	Fire 	null	A	UU
079 Slowpoke	Psychic	Water	S	LC
080 Slowbro		Psychic	Water	S	OU
081 Magnemite	Electric Steel	A	LC
082 Magneton	Electric Steel	A	UU
083 Farfetch'd	Normal	Flying	A	UU
084 Doduo		Normal	Flying	A	LC
085 Dodrio		Normal	Flying	A	UU
086 Seel		Water	null	D	LC
087 Dewgong		Water	Ice	D	UU
088 Grimer		Poison	null	A	LC
089 Muk			Poison	null	A	UU
090 Shellder	Water	null	D	LC
091 Cloyster	Water	Ice		D	OU
092 Gastly		Ghost	Poison	A	LC
093 Haunter		Ghost	Poison	A	UU
094 Gengar		Ghost	Poison	A	OU
095 Onix		Ground	Rock	D	UU
096 Drowzee		Psychic	null	S	LC
097 Hypno		Psychic	null	S	UU
098 Krabby		Water	null	A	LC
099 Kingler		Water	null	A	UU
100 Voltorb		Electric null	S	LC
101 Electrode	Electric null	S	UU
102 Exeggcute	Grass	Psychic	D	LC
103 Exeggutor	Grass	Psychic	A	OU
104 Cubone		Ground	null	D	LC
105 Marowak		Ground	null	D	UU
106 Hitmonlee	Fighting null	A	UU
107 Hitmonchan	Fighting null	A	UU
108 Lickitung	Normal	null	S	UU
109 Koffing		Poison	null	D	LC
110 Weezing		Poison	null	D	UU
111 Rhyhorn		Ground	Rock	S	LC
112 Rhydon		Ground	Rock	D	OU
113 Chansey		Normal	null	S	OU
114 Tanglea		Grass	null	S	UU
115 Kangaskhan	Normal	null	A	UU
116 Horsea		Water	null	S	LC
117 Seadra		Water	null	A	UU
118 Goldeen		Water	null	S	LC
119 Seaking		Water	null	A	UU
120 Staryu		Water	null	A	LC
121 Starmie		Water	Psychic	A	OU
122 Mr.Mine		Psychic	Fairy	S	UU
123 Scyther		Bug		Flying	A	UU
124 Jynx		Ice		Psychic	A	OU
125 Electabuzz	Electric null	A	UU
126 Magmar		Fire	null	A	UU
127 Pinsir		Bug		null	A	UU
128 Tauros		Normal	null	A	OU
129 Magikarp	Water	null	S	LC
130 Gyarados	Water	Flying	A	UU
131 Lapras		Water	Ice		S	OU
132 Ditto		Normal	null	S	UU
133 Eevee		Normal	null	S	LC
134 Vaporeon	Water	null	A	UU
135 Jolteon		Electric null	A	OU
136 Flareon		Fire	null	A	UU
137 Porygon		Normal	null	S	UU
138 Omanyte		Rock	Water	D	LC
139 Omastar		Rock	Water	D	UU
140 Kabuto		Rock	Water	D	LC
141 Kabutops	Rock	Water	A	UU
142 Aerodactyl	Rock	Flying	A	UU
143 Snorlax		Normal	null	A	OU
144 Articuno	Ice		Flying	D	UU
145 Zapdos		Electric Flying	A	OU
146 Moltres		Fire	Flying	A	UU
147 Dratini		Dragon	null	A	LC
148 Dragonair	Dragon	null	A	LC
149 Dragonite	Dragon 	null	A	UU
150 Mewtwo		Psychic	null	A	UBER
151 Mew			Psychic	null	S	UBER
`,c=`1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 0.5 0.0 1.0 1.0 0.5 1.0
1.0 0.5 0.5 1.0 2.0 2.0 1.0 1.0 1.0 1.0 1.0 2.0 0.5 1.0 0.5 1.0 2.0 1.0
1.0 2.0 0.5 1.0 0.5 1.0 1.0 1.0 2.0 1.0 1.0 1.0 2.0 1.0 0.5 1.0 1.0 1.0
1.0 1.0 2.0 0.5 0.5 1.0 1.0 1.0 0.0 2.0 1.0 1.0 1.0 1.0 0.5 1.0 1.0 1.0
1.0 0.5 2.0 1.0 0.5 1.0 1.0 0.5 2.0 0.5 1.0 0.5 2.0 1.0 0.5 1.0 0.5 1.0
1.0 0.5 0.5 1.0 2.0 0.5 1.0 1.0 2.0 2.0 1.0 1.0 1.0 1.0 2.0 1.0 0.5 1.0
2.0 1.0 1.0 1.0 1.0 2.0 1.0 0.5 1.0 0.5 0.5 0.5 2.0 0.0 1.0 2.0 2.0 0.5
1.0 1.0 1.0 1.0 2.0 1.0 1.0 0.5 0.5 1.0 1.0 1.0 0.5 0.5 1.0 1.0 0.0 2.0
1.0 2.0 1.0 2.0 0.5 1.0 1.0 2.0 1.0 0.0 1.0 0.5 2.0 1.0 1.0 1.0 2.0 1.0
1.0 1.0 1.0 0.5 2.0 1.0 2.0 1.0 1.0 1.0 1.0 2.0 0.5 1.0 1.0 1.0 0.5 1.0
1.0 1.0 1.0 1.0 1.0 1.0 2.0 2.0 1.0 1.0 0.5 1.0 1.0 1.0 1.0 0.0 0.5 1.0
1.0 0.5 1.0 1.0 2.0 1.0 0.5 0.5 1.0 0.5 2.0 1.0 1.0 0.5 1.0 2.0 0.5 0.5
1.0 2.0 1.0 1.0 1.0 2.0 0.5 1.0 0.5 2.0 1.0 2.0 1.0 1.0 1.0 1.0 0.5 1.0
0.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 2.0 1.0 1.0 2.0 1.0 0.5 1.0 1.0
1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 2.0 1.0 0.5 0.0
1.0 1.0 1.0 1.0 1.0 1.0 0.5 1.0 1.0 1.0 2.0 1.0 1.0 2.0 1.0 0.5 1.0 0.5
1.0 0.5 0.5 0.5 1.0 2.0 1.0 1.0 1.0 1.0 1.0 1.0 2.0 1.0 1.0 1.0 0.5 2.0
1.0 0.5 1.0 1.0 1.0 1.0 2.0 0.5 1.0 1.0 1.0 1.0 1.0 1.0 2.0 2.0 0.5 1.0`,l=`import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { Dex, Meta, Intent, Suggestion, TeamReport, Role } from "./lib/types";
import { EMPTY_INTENT } from "./lib/types";
import { buildIndex, suggest, complete, analyze, roleLabel, CORE, type Index } from "./lib/engine";
import { parseIntent } from "./lib/intent";
import { getKey, setKey } from "./lib/key";

// The Claude SDK is only downloaded when someone with a key uses it.
const ai = () => import("./lib/ai");
const Museum = lazy(() => import("./Museum"));
import MetaMap from "./MetaMap";
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
import { exportTeam, readHash, writeHash, spriteUrl } from "./lib/showdown";

const TYPE_COLOR: Record<string, string> = {
  Normal: "#a8a77a", Fire: "#ff7a3d", Water: "#4d9bff", Electric: "#f7d02c", Grass: "#5ccf5c", Ice: "#7fe3e0",
  Fighting: "#d94a3d", Poison: "#b35ccf", Ground: "#d9b05c", Flying: "#9db4ff", Psychic: "#ff5c9a", Bug: "#a6c21a",
  Rock: "#bfa63d", Ghost: "#7a5ccf", Dragon: "#7a4dff", Dark: "#7a6a5c", Steel: "#9fb3c8", Fairy: "#f0a0e0",
};
const EXAMPLES = [
  "Rain team that beats Kingambit, no Great Tusk",
  "Hyper offense built around Dragapult",
  "Bulky balance with Gholdengo and lots of hazard control",
  "Sun team, avoid fairy types",
  "Stall that walls Iron Valiant and Raging Bolt",
];
const ARCHETYPE_LABEL: Record<string, string> = {
  rain: "Rain", sun: "Sun", sand: "Sand", snow: "Snow", trickroom: "Trick Room",
  hyperoffense: "Hyper offense", balance: "Balance", stall: "Stall", none: "",
};

const base = import.meta.env.BASE_URL;
async function loadJSON<T>(name: string): Promise<T> {
  const r = await fetch(\`\${base}data/\${name}.json\`);
  if (!r.ok) throw new Error(\`Couldn't load \${name}\`);
  return r.json();
}

// ---------------------------------------------------------------------------------------------

export default function App() {
  const initial = useMemo(readHash, []);
  const [dex, setDex] = useState<Dex | null>(null);
  const [format, setFormat] = useState(initial.format ?? "gen9ou");
  const [meta, setMeta] = useState<Meta | null>(null);
  const [team, setTeam] = useState<string[]>(initial.team ?? []);
  const [locked, setLocked] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState(initial.query ?? "");
  const [intent, setIntent] = useState<Intent>(EMPTY_INTENT);
  const [intentBy, setIntentBy] = useState<"claude" | "keywords" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState(getKey());
  const [showSettings, setShowSettings] = useState(false);
  const [museum, setMuseum] = useState(() => location.hash === "#museum");
  const logoTaps = useRef<number[]>([]);

  // Easter egg: the Konami code, five quick taps on the logo, or the small print in the footer.
  useEffect(() => {
    let pos = 0;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      pos = e.key === KONAMI[pos] ? pos + 1 : e.key === KONAMI[0] ? 1 : 0;
      if (pos === KONAMI.length) { pos = 0; setMuseum(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const tapLogo = () => {
    const now = Date.now();
    logoTaps.current = [...logoTaps.current.filter((t) => now - t < 2000), now];
    if (logoTaps.current.length >= 5) { logoTaps.current = []; setMuseum(true); }
  };

  useEffect(() => {
    loadJSON<Dex>("dex").then(setDex).catch((e) => setError(String(e)));
  }, []);
  useEffect(() => {
    setMeta(null);
    loadJSON<Meta>(format).then(setMeta).catch((e) => setError(String(e)));
  }, [format]);

  const ix: Index | null = useMemo(() => (dex && meta ? buildIndex(dex, meta) : null), [dex, meta]);
  // Drop members that aren't in this format's data (after a format switch or an old link).
  const legalTeam = useMemo(() => (ix ? team.filter((id) => ix.byId.has(id)) : team), [ix, team]);
  const suggestions = useMemo(() => (ix && legalTeam.length < 6 ? suggest(ix, legalTeam, intent, 12) : []), [ix, legalTeam, intent]);
  const report = useMemo(() => (ix ? analyze(ix, legalTeam, intent) : null), [ix, legalTeam, intent]);

  useEffect(() => { if (!museum) writeHash({ format, team: legalTeam, query: intentBy ? query : undefined }); else history.replaceState(null, "", "#museum"); }, [format, legalTeam, query, intentBy, museum]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  if (error && !ix) return <div className="boot">Something went wrong loading data: {error}</div>;
  if (!dex || !meta || !ix || !report) return <div className="boot"><div className="spinner" />Loading {format.replace("gen9", "").toUpperCase()} ladder data…</div>;

  const add = (id: string) => legalTeam.length < 6 && !legalTeam.includes(id) && setTeam([...legalTeam, id]);
  const remove = (id: string) => {
    setTeam(legalTeam.filter((t) => t !== id));
    setLocked((l) => { const n = new Set(l); n.delete(id); return n; });
  };
  const toggleLock = (id: string) => setLocked((l) => { const n = new Set(l); n.has(id) ? n.delete(id) : n.add(id); return n; });

  async function build(text = query) {
    if (!ix || !dex || !meta) return;
    setError(null);
    let next: Intent = EMPTY_INTENT;
    if (text.trim()) {
      if (apiKey) {
        setBusy("Claude is reading your request…");
        try {
          next = await (await ai()).understand(apiKey, text, dex, meta);
          setIntentBy("claude");
        } catch (e) {
          setError(\`\${(await ai()).explainError(e)} Used the built-in parser instead.\`);
          next = parseIntent(text, dex, meta);
          setIntentBy("keywords");
        }
      } else {
        next = parseIntent(text, dex, meta);
        setIntentBy("keywords");
      }
    } else setIntentBy(null);
    setIntent(next);
    setBusy("Searching team combinations…");
    await new Promise((r) => setTimeout(r, 30)); // let the status paint before the search
    const keep = legalTeam.filter((id) => locked.has(id) && !next.exclude.includes(id));
    setTeam(complete(ix, keep, next));
    setBusy(null);
  }

  const fmtInfo = dex.formats.find((f) => f.id === format);

  if (museum) {
    return <Suspense fallback={<div className="boot"><div className="spinner" />Opening the museum…</div>}><Museum dex={dex} onExit={() => setMuseum(false)} /></Suspense>;
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="logo" onClick={tapLogo} role="presentation">◆</span>
          <div>
            <h1>Team Optimizer</h1>
            <p className="sub">Pokémon teams from {fmtInfo?.battles.toLocaleString()} real high-ladder battles</p>
          </div>
        </div>
        <nav className="formats" aria-label="Format">
          {dex.formats.map((f) => (
            <button key={f.id} className={f.id === format ? "on" : ""} onClick={() => { setFormat(f.id); setIntent(EMPTY_INTENT); setIntentBy(null); }}>
              {f.label}
            </button>
          ))}
        </nav>
        <button className="ghost settings" onClick={() => setShowSettings(!showSettings)} title="Claude settings">
          {apiKey ? "● Claude on" : "○ Claude off"}
        </button>
      </header>

      {showSettings && <Settings apiKey={apiKey} onSave={(k) => { setKey(k); setApiKey(k); setShowSettings(false); }} />}

      <section className="command">
        <form onSubmit={(e) => { e.preventDefault(); build(); }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={\`Describe a team… e.g. “\${EXAMPLES[0]}”\`}
            aria-label="Describe the team you want"
          />
          <button type="submit" className="primary" disabled={!!busy}>{busy ? "Working…" : legalTeam.length ? "Rebuild" : "Build team"}</button>
        </form>
        <div className="intent-row">
          {busy && <span className="status"><span className="spinner small" />{busy}</span>}
          {!busy && intentBy && <IntentChips intent={intent} dex={dex} by={intentBy} />}
          {!busy && !intentBy && (
            <span className="examples">Try: {EXAMPLES.slice(1, 4).map((x) => <button key={x} className="link" onClick={() => { setQuery(x); build(x); }}>{x}</button>)}</span>
          )}
        </div>
        {error && <div className="error">{error}</div>}
      </section>

      <main className="grid">
        <div className="col-main">
          <section className="panel">
            <div className="panel-head">
              <h2>Your team</h2>
              <div className="actions">
                {legalTeam.length > 0 && legalTeam.length < 6 && <button className="primary small" onClick={() => setTeam(complete(ix, legalTeam, intent))}>Auto-complete</button>}
                {legalTeam.length > 0 && <button className="ghost small" onClick={() => { navigator.clipboard.writeText(exportTeam(dex, meta, legalTeam)); setToast("Showdown team copied"); }}>Copy for Showdown</button>}
                {legalTeam.length > 0 && <button className="ghost small" onClick={() => { navigator.clipboard.writeText(location.href); setToast("Link copied"); }}>Share link</button>}
                {legalTeam.length > 0 && <button className="ghost small" onClick={() => { setTeam([]); setLocked(new Set()); }}>Clear</button>}
              </div>
            </div>
            <div className="slots">
              {Array.from({ length: 6 }, (_, i) => legalTeam[i]).map((id, i) =>
                id ? (
                  <MemberCard key={id} ix={ix} id={id} locked={locked.has(id)} onLock={() => toggleLock(id)} onRemove={() => remove(id)} />
                ) : (
                  <EmptySlot key={\`empty-\${i}\`} ix={ix} team={legalTeam} onPick={add} first={i === legalTeam.length} />
                ),
              )}
            </div>
            {legalTeam.length > 0 && <p className="hint">Lock the members you want to keep; <b>Rebuild</b> refills the rest.</p>}
          </section>

          {suggestions.length > 0 && (
            <section className="panel">
              <div className="panel-head">
                <h2>{legalTeam.length ? "Best next picks" : "Strong starting points"}</h2>
                <span className="muted">ranked live from {meta.label} ladder data</span>
              </div>
              <div className="suggestions">
                {suggestions.slice(0, 8).map((s, i) => <SuggestionCard key={s.id} ix={ix} s={s} rank={i + 1} best={suggestions[0].score} onAdd={() => add(s.id)} />)}
              </div>
            </section>
          )}

          <MetaMap ix={ix} team={legalTeam} picks={suggestions.map((s) => s.id)} onAdd={add} />

          <Coach ix={ix} team={legalTeam} report={report} suggestions={suggestions} request={intentBy ? query : ""} apiKey={apiKey} onNeedKey={() => setShowSettings(true)} />
        </div>

        <aside className="col-side">
          <Score report={report} size={legalTeam.length} />
          <Threats ix={ix} report={report} />
          <Weakness ix={ix} report={report} team={legalTeam} />
          <Roles ix={ix} report={report} />
        </aside>
      </main>

      <footer>
        Data: Smogon usage statistics ({dex.month}, {meta.cutoff}+ rating) and Pokémon Showdown via @pkmn/dex. Sprites: Pokémon Showdown.
        Rebuilt in 2026 from a 2019 Java app, <button className="link quiet" onClick={() => setMuseum(true)}>now in a museum</button>. Pokémon is © Nintendo / Game Freak; this is a fan tool.
      </footer>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------

function Sprite({ ix, id, size = 72 }: { ix: Index; id: string; size?: number }) {
  return (
    <img
      className="sprite"
      src={spriteUrl(ix.dex, id)}
      width={size}
      height={size}
      alt=""
      loading="lazy"
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.dataset.fallback) { img.dataset.fallback = "1"; img.src = spriteUrl(ix.dex, id, "gen5"); }
      }}
    />
  );
}

function Types({ types }: { types: string[] }) {
  return <span className="types">{types.map((t) => <span key={t} className="type" style={{ background: TYPE_COLOR[t] }}>{t}</span>)}</span>;
}

function MemberCard({ ix, id, locked, onLock, onRemove }: { ix: Index; id: string; locked: boolean; onLock: () => void; onRemove: () => void }) {
  const sp = ix.dex.pokemon[id];
  const m = ix.byId.get(id)!;
  const roles = [...(ix.rolesOf.get(id) ?? [])].filter((r) => (CORE as Role[]).includes(r) || r === "setup" || r === "weather");
  return (
    <div className={\`slot member \${locked ? "locked" : ""}\`} style={{ ["--accent" as string]: TYPE_COLOR[sp.types[0]] }}>
      <div className="slot-tools">
        <button className="icon" onClick={onLock} title={locked ? "Unlock" : "Lock (keep on rebuild)"} aria-pressed={locked}>{locked ? "🔒" : "🔓"}</button>
        <button className="icon" onClick={onRemove} title="Remove">✕</button>
      </div>
      <Sprite ix={ix} id={id} size={96} />
      <div className="name">{sp.name}</div>
      <Types types={sp.types} />
      <div className="meta-line">{(m.usage * 100).toFixed(1)}% usage · {m.items[0] ? ix.dex.items[m.items[0][0]] : ""}</div>
      <div className="role-tags">{roles.slice(0, 3).map((r) => <span key={r}>{roleLabel(r)}</span>)}</div>
    </div>
  );
}

function EmptySlot({ ix, team, onPick, first }: { ix: Index; team: string[]; onPick: (id: string) => void; first: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) ref.current?.focus(); }, [open]);
  const results = useMemo(() => {
    const s = q.toLowerCase().replace(/[^a-z0-9]/g, "");
    return ix.meta.mons
      .filter((m) => !team.includes(m.id) && !team.some((t) => ix.dex.pokemon[t].base === ix.dex.pokemon[m.id].base))
      .filter((m) => !s || m.id.includes(s) || ix.dex.pokemon[m.id].types.some((t) => t.toLowerCase() === s))
      .slice(0, 8);
  }, [q, ix, team]);
  if (!open) {
    return <button className={\`slot empty \${first ? "next" : ""}\`} onClick={() => setOpen(true)}><span className="plus">+</span><span>Add Pokémon</span></button>;
  }
  return (
    <div className="slot picker" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or type…" onKeyDown={(e) => { if (e.key === "Enter" && results[0]) { onPick(results[0].id); setOpen(false); } }} />
      <ul>
        {results.map((m) => (
          <li key={m.id}><button onClick={() => { onPick(m.id); setOpen(false); }}><Sprite ix={ix} id={m.id} size={28} />{ix.dex.pokemon[m.id].name}<span className="muted">{(m.usage * 100).toFixed(1)}%</span></button></li>
        ))}
      </ul>
      <button className="link" onClick={() => setOpen(false)}>Cancel</button>
    </div>
  );
}

const REASON_ICON: Record<string, string> = { synergy: "⇄", threat: "⛨", defense: "◈", role: "✦", usage: "▲", intent: "◎", warning: "!" };

function SuggestionCard({ ix, s, rank, best, onAdd }: { ix: Index; s: Suggestion; rank: number; best: number; onAdd: () => void }) {
  const sp = ix.dex.pokemon[s.id];
  const pctOfBest = Math.max(8, Math.min(100, (s.score / (best || 1)) * 100));
  return (
    <div className="suggestion" style={{ ["--accent" as string]: TYPE_COLOR[sp.types[0]] }}>
      <span className="rank">{rank}</span>
      <Sprite ix={ix} id={s.id} size={64} />
      <div className="s-body">
        <div className="s-title"><b>{sp.name}</b><Types types={sp.types} /></div>
        <div className="bar"><span style={{ width: \`\${pctOfBest}%\` }} /></div>
        <ul className="reasons">
          {s.reasons.slice(0, 3).map((r, i) => <li key={i} className={\`r-\${r.kind}\`}><span className="ri">{REASON_ICON[r.kind]}</span>{r.text}</li>)}
        </ul>
      </div>
      <button className="primary small" onClick={onAdd}>Add</button>
    </div>
  );
}

function Score({ report, size }: { report: TeamReport; size: number }) {
  const r = report.rating;
  const C = 2 * Math.PI * 52;
  const bars: [string, number][] = [["Threat coverage", report.threat], ["Defensive spread", report.defense], ["Roles covered", report.roles], ["Synergy", report.synergy]];
  return (
    <section className="panel score">
      <div className="ring">
        <svg viewBox="0 0 120 120" aria-hidden>
          <circle cx="60" cy="60" r="52" className="track" />
          <circle cx="60" cy="60" r="52" className="val" strokeDasharray={\`\${(C * r) / 100} \${C}\`} />
        </svg>
        <div className="ring-num"><b>{r}</b><span>{size < 6 ? \`\${size}/6\` : "rating"}</span></div>
      </div>
      <div className="bars">
        {bars.map(([label, v]) => (
          <div key={label} className="mini"><span>{label}</span><div className="bar"><span style={{ width: \`\${Math.round(v * 100)}%\` }} /></div><em>{Math.round(v * 100)}</em></div>
        ))}
      </div>
    </section>
  );
}

function Threats({ ix, report }: { ix: Index; report: TeamReport }) {
  const rows = report.threats.slice(0, 24);
  const weak = report.threats.filter((t) => t.coverage < 0.45).slice(0, 3);
  return (
    <section className="panel">
      <div className="panel-head"><h2>Threat radar</h2><span className="muted">top {rows.length} by usage</span></div>
      <div className="threats">
        {rows.map((t) => {
          const level = t.coverage >= 0.75 ? "good" : t.coverage >= 0.45 ? "ok" : "bad";
          const tip = \`\${ix.dex.pokemon[t.id].name} · \${(t.usage * 100).toFixed(0)}% usage · \${t.by ? \`answered by \${ix.dex.pokemon[t.by[0]].name} (\${Math.round(t.coverage * 100)}%)\` : "no answer on your team"}\`;
          return <div key={t.id} className={\`threat \${level} \${t.targeted ? "targeted" : ""}\`} title={tip}><Sprite ix={ix} id={t.id} size={44} /></div>;
        })}
      </div>
      {weak.length > 0 && <p className="muted small-text">Biggest gaps: {weak.map((t) => ix.dex.pokemon[t.id].name).join(", ")}</p>}
    </section>
  );
}

function multLabel(m: number) {
  if (m === 0) return "0";
  if (m >= 4) return "4×";
  if (m >= 2) return "2×";
  if (m <= 0.25) return "¼";
  if (m < 1) return "½";
  return "";
}

function Weakness({ ix, report, team }: { ix: Index; report: TeamReport; team: string[] }) {
  if (!team.length) return null;
  const rows = [...report.weakness].sort((a, b) => b.weak - b.resist - (a.weak - a.resist) || b.pressure - a.pressure);
  return (
    <section className="panel">
      <div className="panel-head"><h2>Type defense</h2><span className="muted">sorted by risk</span></div>
      <table className="matrix">
        <thead><tr><th />{team.map((id) => <th key={id}><Sprite ix={ix} id={id} size={28} /></th>)}<th>±</th></tr></thead>
        <tbody>
          {rows.map((w) => {
            const net = w.resist - w.weak;
            return (
              <tr key={w.type} className={w.weak >= 3 && net < 0 ? "risk" : ""}>
                <th><span className="type tiny" style={{ background: TYPE_COLOR[w.type] }}>{w.type}</span></th>
                {w.mults.map((m, i) => <td key={i} className={m > 1 ? "weak" : m < 1 ? "res" : ""}>{multLabel(m)}</td>)}
                <td className={net < 0 ? "neg" : net > 0 ? "pos" : ""}>{net > 0 ? \`+\${net}\` : net}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function Roles({ ix, report }: { ix: Index; report: TeamReport }) {
  const show: Role[] = [...CORE, "setup", "recovery", "status"];
  return (
    <section className="panel">
      <div className="panel-head"><h2>Roles</h2></div>
      <ul className="roles">
        {show.map((r) => {
          const who = report.roleMap[r];
          return <li key={r} className={who.length ? "have" : (CORE as Role[]).includes(r) ? "missing" : "none"}><span>{roleLabel(r)}</span><em>{who.length ? who.map((id) => ix.dex.pokemon[id].name).join(", ") : (CORE as Role[]).includes(r) ? "missing" : "—"}</em></li>;
        })}
      </ul>
    </section>
  );
}

function IntentChips({ intent, dex, by }: { intent: Intent; dex: Dex; by: "claude" | "keywords" }) {
  const n = (id: string) => dex.pokemon[id]?.name ?? id;
  const chips: [string, string][] = [];
  if (intent.archetype !== "none") chips.push(["style", ARCHETYPE_LABEL[intent.archetype]]);
  if (intent.monotype) chips.push(["style", \`Mono \${intent.monotype}\`]);
  intent.include.forEach((id) => chips.push(["inc", \`+ \${n(id)}\`]));
  intent.beat.forEach((id) => chips.push(["beat", \`beats \${n(id)}\`]));
  intent.exclude.forEach((id) => chips.push(["exc", \`no \${n(id)}\`]));
  intent.preferTypes.forEach((t) => chips.push(["inc", \`+ \${t}\`]));
  intent.avoidTypes.forEach((t) => chips.push(["exc", \`no \${t}\`]));
  return (
    <span className="chips">
      <span className={\`source \${by}\`}>{by === "claude" ? "Understood by Claude Opus 5.5" : "Keyword match"}</span>
      {chips.length ? chips.map(([k, t], i) => <span key={i} className={\`chip \${k}\`}>{t}</span>) : <span className="muted">no specific constraints found</span>}
    </span>
  );
}

function Settings({ apiKey, onSave }: { apiKey: string; onSave: (k: string) => void }) {
  const [k, setK] = useState(apiKey);
  return (
    <section className="panel settings-panel">
      <h2>Claude</h2>
      <p>
        With an Anthropic API key, Claude Opus 5.5 reads free-form requests and coaches your finished team. The key is stored only in this
        browser and sent only to <code>api.anthropic.com</code>. Everything else works without it.
      </p>
      <form onSubmit={(e) => { e.preventDefault(); onSave(k); }}>
        <input type="password" value={k} onChange={(e) => setK(e.target.value)} placeholder="sk-ant-…" autoComplete="off" />
        <button className="primary" type="submit">Save</button>
        {apiKey && <button className="ghost" type="button" onClick={() => onSave("")}>Remove key</button>}
      </form>
    </section>
  );
}

function Coach({ ix, team, report, suggestions, request, apiKey, onNeedKey }: {
  ix: Index; team: string[]; report: TeamReport; suggestions: Suggestion[]; request: string; apiKey: string; onNeedKey: () => void;
}) {
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "streaming" | "done" | "error">("idle");
  const abort = useRef<AbortController | null>(null);
  const teamKey = team.join(",");
  useEffect(() => { abort.current?.abort(); setText(""); setState("idle"); }, [teamKey]);

  async function run() {
    if (!apiKey) return onNeedKey();
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    setText("");
    setState("streaming");
    try {
      await (await ai()).coach(apiKey, ix.dex, ix.meta, team, report, suggestions, request, (t) => setText((x) => x + t), ctrl.signal);
      setState("done");
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setText((await ai()).explainError(e));
      setState("error");
    }
  }
  if (team.length < 3) return null;
  return (
    <section className="panel coach">
      <div className="panel-head">
        <h2>Coach</h2>
        <button className="primary small" onClick={run} disabled={state === "streaming"}>
          {state === "streaming" ? "Thinking…" : text ? "Ask again" : apiKey ? "Get a game plan" : "Add a Claude key"}
        </button>
      </div>
      {!text && state === "idle" && <p className="muted">Claude Opus 5.5 reads this team's numbers and writes a game plan: win condition, lead, and the matchups to watch.</p>}
      {text && <div className={\`coach-text \${state}\`}>{text.split(/\\n+/).map((p, i) => <p key={i}>{p}</p>)}{state === "streaming" && <span className="cursor" />}</div>}
    </section>
  );
}
`,u=`import { useEffect, useMemo, useRef, useState } from "react";
import type { Index } from "./lib/engine";
import { alphaAt, bounds, buildGraph, placeLabels, settle, step, type MetaGraph } from "./lib/metamap";
import { spriteUrl } from "./lib/showdown";

const TICKS = 320;
const TICKS_PER_FRAME = 2;
type View = { x: number; y: number; w: number; h: number };

function reducedMotion() {
  return typeof window === "undefined" || typeof requestAnimationFrame !== "function" || !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The whole tier as a living map: Pokémon that top players pair more often than chance pull together,
 * so the meta's real cores show up as clusters. Your team glows; the best next picks pulse.
 */
export default function MetaMap({ ix, team, picks, onAdd }: { ix: Index; team: string[]; picks: string[]; onAdd: (id: string) => void }) {
  const graph = useMemo<MetaGraph>(() => {
    const g = buildGraph(ix);
    return reducedMotion() ? settle(g, TICKS) : g;
  }, [ix]);
  const [, setFrame] = useState(0);
  const [settled, setSettled] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const [view, setView] = useState<View | null>(null); // null = fit everything
  const drag = useRef<{ x: number; y: number; v: View; moved: boolean } | null>(null);
  const svg = useRef<SVGSVGElement>(null);

  // Animate the layout settling, a couple of simulation steps per frame.
  useEffect(() => {
    setFocus(null);
    setView(null);
    if (reducedMotion()) { setSettled(true); return; }
    setSettled(false);
    let t = 0;
    let raf = 0;
    const run = () => {
      for (let i = 0; i < TICKS_PER_FRAME && t < TICKS; i++, t++) step(graph, alphaAt(t, TICKS));
      setFrame((f) => f + 1);
      if (t < TICKS) raf = requestAnimationFrame(run);
      else setSettled(true);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [graph]);

  const { nodes, edges, cores, adj, byId } = graph;
  const coreLabels = placeLabels(graph);
  const box = bounds(graph);
  const labelTop = Math.min(box.y, ...coreLabels.map((c) => c.y - 24));
  const fit = { ...box, y: labelTop, h: box.h + (box.y - labelTop) };
  const v = view ?? fit;
  const teamIdx = new Set(team.map((id) => byId.get(id)).filter((i): i is number => i !== undefined));
  const pickRank = new Map(picks.slice(0, 5).map((id, r) => [byId.get(id), r + 1] as const));
  const near = focus !== null ? new Set([focus, ...adj[focus].map(([j]) => j)]) : null;
  const name = (i: number) => ix.dex.pokemon[nodes[i].id]?.name ?? nodes[i].id;
  const coreColor = (c: number) => cores[c]?.color ?? "#8a91a8";

  // --- pan and zoom -------------------------------------------------------------------------------
  const toWorld = (cx: number, cy: number) => {
    const r = svg.current!.getBoundingClientRect();
    const s = Math.max(v.w / r.width, v.h / r.height); // preserveAspectRatio="xMidYMid meet"
    return { x: v.x + v.w / 2 + (cx - r.left - r.width / 2) * s, y: v.y + v.h / 2 + (cy - r.top - r.height / 2) * s, s };
  };
  const zoom = (factor: number, cx?: number, cy?: number) => {
    const c = cx !== undefined && cy !== undefined && svg.current ? toWorld(cx, cy) : { x: v.x + v.w / 2, y: v.y + v.h / 2 };
    const w = Math.min(Math.max(v.w * factor, 220), fit.w * 1.6);
    const h = (w / v.w) * v.h;
    setView({ x: c.x - (c.x - v.x) * (w / v.w), y: c.y - (c.y - v.y) * (h / v.h), w, h });
  };
  const zoomTo = (ids: string[]) => {
    const ps = ids.map((id) => nodes[byId.get(id)!]);
    const x0 = Math.min(...ps.map((p) => p.x - p.r)) - 60, x1 = Math.max(...ps.map((p) => p.x + p.r)) + 60;
    const y0 = Math.min(...ps.map((p) => p.y - p.r)) - 70, y1 = Math.max(...ps.map((p) => p.y + p.r)) + 50;
    setView({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  };
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });
  const zoomed = view !== null;

  const f = focus !== null ? nodes[focus] : null;
  const fMon = f ? ix.byId.get(f.id) : undefined;
  const fCore = f && f.cluster >= 0 ? cores[f.cluster] : undefined;

  return (
    <section className="panel metamap">
      <div className="panel-head">
        <h2>Meta map</h2>
        <span className="muted">{nodes.length} Pokémon · {cores.length} cores found in {ix.meta.label} pairings</span>
      </div>
      <div className="map-stage">
        <svg
          ref={svg}
          className={\`map \${settled ? "settled" : ""}\`}
          viewBox={\`\${v.x} \${v.y} \${v.w} \${v.h}\`}
          style={{ touchAction: zoomed ? "none" : "pan-y" }}
          role="img"
          aria-label={\`Map of \${ix.meta.label}: \${cores.map((c) => c.label).join(", ")}\`}
          onPointerDown={(e) => {
            if (!zoomed && e.pointerType !== "mouse") return;
            drag.current = { x: e.clientX, y: e.clientY, v, moved: false };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || !svg.current) return;
            const r = svg.current.getBoundingClientRect();
            const s = Math.max(d.v.w / r.width, d.v.h / r.height);
            const dx = e.clientX - d.x, dy = e.clientY - d.y;
            if (!d.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
            d.moved = true;
            setView({ ...d.v, x: d.v.x - dx * s, y: d.v.y - dy * s });
          }}
          onPointerUp={() => { setTimeout(() => (drag.current = null)); }}
          onPointerLeave={() => (drag.current = null)}
          onClick={(e) => { if (e.target === svg.current && !drag.current?.moved) setFocus(null); }}
        >
          <defs>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <g className="edges">
            {edges.map((e, k) => {
              const a = nodes[e.a], b = nodes[e.b];
              const onTeam = teamIdx.has(e.a) && teamIdx.has(e.b);
              const lit = focus !== null && (e.a === focus || e.b === focus);
              const same = a.cluster === b.cluster && a.cluster >= 0;
              const op = lit ? 0.95 : onTeam ? 0.9 : near ? 0.04 : 0.1 + 0.3 * e.w;
              return (
                <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                  stroke={onTeam ? "#ffd35c" : same ? coreColor(a.cluster) : "#cfd6ff"}
                  strokeWidth={onTeam ? 4 : lit ? 1.5 + 3 * e.w : 1 + 2 * e.w} strokeOpacity={op} />
              );
            })}
          </g>

          <g className="core-labels">
            {coreLabels.map((c) => (
              <text key={c.id} x={c.x} y={c.y} fill={c.color} className="core-label" onClick={() => zoomTo(c.members)}>{c.label}</text>
            ))}
          </g>

          <g className="nodes">
            {nodes.map((p, i) => {
              const mine = teamIdx.has(i);
              const rank = pickRank.get(i);
              const dim = near && !near.has(i);
              const showName = mine || i === focus || (near?.has(i) ?? p.r > 30);
              return (
                <g key={p.id} transform={\`translate(\${p.x} \${p.y})\`} opacity={dim ? 0.18 : 1}
                  className={\`node\${mine ? " mine" : ""}\${rank ? " pick" : ""}\`}
                  role="button" aria-label={name(i)} tabIndex={-1}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setFocus(i)}
                  onClick={(e) => { e.stopPropagation(); if (!drag.current?.moved) setFocus(i === focus ? null : i); }}
                  onDoubleClick={() => onAdd(p.id)}
                >
                  <title>{name(i)}</title>
                  {mine && <circle r={p.r + 7} className="halo" filter="url(#glow)" />}
                  {rank && !mine && <circle r={p.r + 6} className="pulse" />}
                  <circle r={p.r} className="disc" stroke={p.cluster >= 0 ? coreColor(p.cluster) : "#5a6078"} />
                  <image href={spriteUrl(ix.dex, p.id)} x={-p.r * 1.05} y={-p.r * 1.05} width={p.r * 2.1} height={p.r * 2.1}
                    onError={(e) => { const img = e.currentTarget; if (!img.dataset.fallback) { img.dataset.fallback = "1"; img.setAttribute("href", spriteUrl(ix.dex, p.id, "gen5")); } }} />
                  {rank && !mine && <g transform={\`translate(\${p.r * 0.75} \${-p.r * 0.75})\`} className="rank"><circle r={9} /><text y={3.5}>{rank}</text></g>}
                  {showName && <text y={p.r + 13} className="node-name">{name(i)}</text>}
                </g>
              );
            })}
          </g>
        </svg>

        <div className="map-tools">
          <button className="ghost small" onClick={() => zoom(1 / 1.4)} aria-label="Zoom in">+</button>
          <button className="ghost small" onClick={() => zoom(1.4)} aria-label="Zoom out">−</button>
          {zoomed && <button className="ghost small" onClick={() => setView(null)}>Fit</button>}
          {team.length > 1 && <button className="ghost small" onClick={() => zoomTo(team.filter((id) => byId.has(id)))}>My team</button>}
        </div>

        {f && fMon && (
          <div className="map-card" style={{ borderColor: fCore?.color }}>
            <div className="map-card-head">
              <b>{name(focus!)}</b>
              <span className="muted">{(fMon.usage * 100).toFixed(1)}% usage</span>
            </div>
            {fCore && <div className="map-core" style={{ color: fCore.color }}>{fCore.label} core</div>}
            <div className="map-mates">
              {adj[focus!].slice(0, 5).map(([j, lift]) => (
                <button key={j} className="mate" onClick={() => setFocus(j)}>
                  {name(j)} <b>×{lift.toFixed(1)}</b>
                </button>
              ))}
            </div>
            <div className="map-card-foot">
              <span className="muted">×N = paired N times more often than chance</span>
              {team.includes(f.id) ? <span className="on-team">On your team</span>
                : <button className="primary small" disabled={team.length >= 6} onClick={() => onAdd(f.id)}>{team.length >= 6 ? "Team full" : "Add to team"}</button>}
            </div>
          </div>
        )}
      </div>
      <p className="hint">
        Lines join Pokémon that top players pair more often than chance; size is usage; colour is the core it belongs to.
        <span className="legend"><i className="lg mine" /> your team <i className="lg pick" /> best next picks</span>
        Tap a Pokémon to see its partners, or a core's name to zoom in.
      </p>
    </section>
  );
}
`,d=`// Claude in the browser, with the user's own API key (kept in localStorage, sent only to api.anthropic.com).
//   - understand(): plain-English request -> Intent, via structured outputs
//   - coach():      streamed game plan for the finished team
// Both use Claude Opus 5.5 with server-side refusal fallbacks enabled.

import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { Dex, Intent, Meta, TeamReport, Suggestion } from "./types";
import { roleLabel } from "./engine";

const MODEL = "claude-opus-5-5";
const FALLBACK_BETA = "server-side-fallback-2026-07-01";

function client(key: string) {
  // The key belongs to the person using the page and never leaves their browser except to Anthropic.
  return new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true });
}

export function explainError(e: unknown): string {
  if (e instanceof Anthropic.AuthenticationError) return "That API key was rejected. Check it in Settings.";
  if (e instanceof Anthropic.PermissionDeniedError) return "This API key can't use Claude Opus 5.5.";
  if (e instanceof Anthropic.RateLimitError) return "Rate limited by the API. Try again in a moment.";
  if (e instanceof Anthropic.APIConnectionError) return "Couldn't reach the Anthropic API.";
  if (e instanceof Anthropic.APIError) return \`API error \${e.status}: \${e.message}\`;
  return e instanceof Error ? e.message : String(e);
}

const ARCHETYPES = ["rain", "sun", "sand", "snow", "trickroom", "hyperoffense", "balance", "stall", "none"] as const;

function intentSchema(types: string[]) {
  const Type = z.enum(types as [string, ...string[]]);
  return z.object({
    archetype: z.enum(ARCHETYPES).describe("Team style. 'none' if the request doesn't imply one."),
    include: z.array(z.string()).describe("Pokemon ids the team must contain"),
    exclude: z.array(z.string()).describe("Pokemon ids the team must not contain"),
    preferTypes: z.array(Type).describe("Types the user wants on the team"),
    avoidTypes: z.array(Type).describe("Types the user does not want"),
    beat: z.array(z.string()).describe("Pokemon ids the team must handle well"),
    monotype: Type.nullable().describe("For monotype requests, the single type every member shares"),
    summary: z.string().describe("One short sentence restating the request, in the user's terms"),
  });
}

export async function understand(key: string, text: string, dex: Dex, meta: Meta): Promise<Intent> {
  const roster = meta.mons.map((m) => \`\${m.id}: \${dex.pokemon[m.id].name}\`).join("\\n");
  const res = await client(key).beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: [FALLBACK_BETA],
    fallbacks: "default",
    thinking: { type: "adaptive" },
    output_config: { effort: "low", format: zodOutputFormat(intentSchema(dex.types)) },
    system:
      \`You translate a Pokemon team request for the \${meta.label} format (Smogon singles, \${meta.month} metagame) into constraints for a team-building engine. \` +
      \`Use only ids from this roster; map nicknames and partial names to the closest id, and leave out Pokemon that aren't on it.\\n\\n\${roster}\`,
    messages: [{ role: "user", content: text }],
  });
  if (res.stop_reason === "refusal") throw new Error("Claude declined this request.");
  const out = res.parsed_output;
  if (!out) throw new Error("Claude's answer couldn't be read. Try rephrasing.");
  const known = (ids: string[]) => ids.map((s) => s.toLowerCase().replace(/[^a-z0-9]/g, "")).filter((id) => meta.mons.some((m) => m.id === id));
  return {
    archetype: out.archetype,
    include: known(out.include).slice(0, 6),
    exclude: known(out.exclude),
    preferTypes: out.preferTypes,
    avoidTypes: out.avoidTypes,
    beat: known(out.beat),
    monotype: out.monotype,
    summary: out.summary,
  };
}

/** Compact facts about the team for the coach, so its advice rests on the same numbers the user sees. */
function briefing(dex: Dex, meta: Meta, team: string[], report: TeamReport, alternatives: Suggestion[], request: string) {
  const by = new Map(meta.mons.map((m) => [m.id, m]));
  const n = (id: string) => dex.pokemon[id]?.name ?? id;
  const members = team.map((id) => {
    const m = by.get(id)!;
    const sp = dex.pokemon[id];
    return {
      name: sp.name,
      types: sp.types,
      baseStats: sp.stats,
      commonSet: {
        moves: m.moves.slice(0, 6).map(([mv, s]) => \`\${dex.moves[mv]?.name} \${Math.round(s * 100)}%\`),
        items: m.items.slice(0, 2).map(([i, s]) => \`\${dex.items[i]} \${Math.round(s * 100)}%\`),
        ability: m.abilities[0] && dex.abilities[m.abilities[0][0]],
        tera: m.tera.slice(0, 2).map(([t]) => t),
      },
    };
  });
  return {
    format: \`\${meta.label}, \${meta.month} ladder at \${meta.cutoff}+ rating (\${meta.battles.toLocaleString()} battles)\`,
    request: request || null,
    team: members,
    rating: report.rating,
    threatsAnsweredShare: Math.round(report.threat * 100),
    weakSpots: report.threats.filter((t) => t.coverage < 0.5).slice(0, 6).map((t) => ({ threat: n(t.id), usage: \`\${Math.round(t.usage * 100)}%\`, bestAnswer: t.by ? n(t.by[0]) : null })),
    stackedWeaknesses: report.weakness.filter((w) => w.weak >= 3 && w.weak > w.resist).map((w) => w.type),
    missingRoles: report.missingRoles.map(roleLabel),
    alternativesForAnOpenSlot: alternatives.slice(0, 4).map((s) => ({ name: n(s.id), why: s.reasons.slice(0, 2).map((r) => r.text) })),
  };
}

export async function coach(
  key: string,
  dex: Dex,
  meta: Meta,
  team: string[],
  report: TeamReport,
  alternatives: Suggestion[],
  request: string,
  onText: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const stream = client(key).beta.messages.stream(
    {
      model: MODEL,
      max_tokens: 16000,
      betas: [FALLBACK_BETA],
      fallbacks: "default",
      thinking: { type: "adaptive" },
      output_config: { effort: "medium" },
      system:
        "You are a top-ladder Smogon singles coach. Using only the facts in the briefing, write a game plan for this team: " +
        "its win condition, a good lead, how each member earns its slot, the two matchups to fear and how to play them, and one concrete change worth trying. " +
        "Be specific and confident, use Pokemon and move names, and keep it under 250 words. Plain text: short paragraphs, '- ' bullets allowed, no headings, no tables.",
      messages: [{ role: "user", content: JSON.stringify(briefing(dex, meta, team, report, alternatives, request)) }],
    },
    { signal },
  );
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") onText(event.delta.text);
  }
  const final = await stream.finalMessage();
  if (final.stop_reason === "refusal") throw new Error("Claude declined to coach this team.");
}
`,f=`// The team engine. Everything here is plain data in, data out, so it runs in the browser and in tests.
//
// A candidate is scored on five things, all from the month's high-ladder statistics:
//   synergy  - how much more often top players pair it with the current team than chance (teammate lift)
//   threats  - how much it raises the team's chance of answering the most-used Pokemon (checks & counters)
//   defense  - whether it stops type weaknesses from stacking, weighted by how common each attacking type is
//   roles    - whether it brings a job the team lacks (hazards, removal, pivoting, speed, ...)
//   usage    - how established it is in the tier
// plus whatever the user asked for (archetype, types, must-beat threats).

import type {
  Dex, Meta, MonStats, Intent, Role, Reason, Suggestion, TeamReport, ThreatRow, Archetype,
} from "./types";

// --- move and ability knowledge -------------------------------------------------------------

const ROLE_MOVES: Partial<Record<Role, string[]>> = {
  hazards: ["stealthrock", "spikes", "toxicspikes", "stickyweb", "ceaselessedge", "stoneaxe"],
  removal: ["defog", "rapidspin", "mortalspin", "tidyup", "courtchange"],
  pivot: ["uturn", "voltswitch", "flipturn", "partingshot", "teleport", "chillyreception", "shedtail"],
  setup: ["swordsdance", "dragondance", "nastyplot", "calmmind", "bulkup", "quiverdance", "shellsmash", "curse",
    "agility", "shiftgear", "victorydance", "bellydrum", "coil", "tailglow", "geomancy", "filletaway", "tidyup"],
  recovery: ["recover", "roost", "slackoff", "softboiled", "moonlight", "synthesis", "morningsun", "shoreup", "wish",
    "strengthsap", "milkdrink", "rest", "lifedew", "junglehealing", "lunarblessing"],
  status: ["willowisp", "toxic", "thunderwave", "spore", "glare", "yawn", "nuzzle", "sleeppowder", "stunspore"],
  trickroom: ["trickroom"],
};
const ROLE_LABEL: Record<Role, string> = {
  hazards: "Hazards", removal: "Hazard removal", pivot: "Pivoting", speed: "Speed", priority: "Priority",
  setup: "Setup sweeper", recovery: "Reliable recovery", status: "Status spreading", weather: "Weather", trickroom: "Trick Room",
};
/** Roles every team should cover, in order of importance. */
const CORE_ROLES: Role[] = ["hazards", "removal", "pivot", "speed", "priority"];

export const WEATHER_SETTERS: Record<string, Archetype> = {
  drizzle: "rain", primordialsea: "rain", drought: "sun", desolateland: "sun", orichalcumpulse: "sun",
  sandstream: "sand", snowwarning: "snow",
};
export const WEATHER_ABUSERS: Record<string, Archetype> = {
  swiftswim: "rain", raindish: "rain", hydration: "rain", dryskin: "rain",
  chlorophyll: "sun", solarpower: "sun", protosynthesis: "sun", flowergift: "sun", harvest: "sun",
  sandrush: "sand", sandforce: "sand", sandveil: "sand",
  slushrush: "snow", icebody: "snow", snowcloak: "snow", iceface: "snow",
};
/** Rain and sun also reward the matching move types. */
const WEATHER_TYPES: Partial<Record<Archetype, string>> = { rain: "Water", sun: "Fire" };

/** Defensive abilities that change type matchups: ability -> attacking type -> multiplier. */
const ABILITY_DEFENSE: Record<string, Record<string, number>> = {
  levitate: { Ground: 0 }, eartheater: { Ground: 0 },
  flashfire: { Fire: 0 }, wellbakedbody: { Fire: 0 },
  waterabsorb: { Water: 0 }, stormdrain: { Water: 0 }, dryskin: { Water: 0, Fire: 1.25 },
  voltabsorb: { Electric: 0 }, lightningrod: { Electric: 0 }, motordrive: { Electric: 0 },
  sapsipper: { Grass: 0 }, thickfat: { Fire: 0.5, Ice: 0.5 }, heatproof: { Fire: 0.5 },
  purifyingsalt: { Ghost: 0.5 }, waterbubble: { Fire: 0.5 }, windrider: {}, fluffy: { Fire: 2 },
};

// --- indexing ---------------------------------------------------------------------------------

export interface Index {
  dex: Dex;
  meta: Meta;
  byId: Map<string, MonStats>;
  mates: Map<string, Map<string, number>>;
  answers: Map<string, Map<string, number>>;
  threats: MonStats[];
  /** how much of the meta's damage comes from each attacking type (0..1, sums to 1) */
  typePressure: Record<string, number>;
  rolesOf: Map<string, Set<Role>>;
}

const MOVE_SHARE_FOR_ROLE = 0.25;

export function buildIndex(dex: Dex, meta: Meta): Index {
  const byId = new Map(meta.mons.map((m) => [m.id, m]));
  const mates = new Map(meta.mons.map((m) => [m.id, new Map(m.mates)]));
  const answers = new Map(meta.mons.map((m) => [m.id, new Map(m.answers)]));
  const threats = meta.mons.slice(0, meta.threats);

  // Attacking-type pressure: usage-weighted share of attacking moves across the threat list.
  const pressure: Record<string, number> = Object.fromEntries(dex.types.map((t) => [t, 0]));
  for (const t of threats) {
    for (const [mv, share] of t.moves) {
      const m = dex.moves[mv];
      if (m && m.cat !== "Status" && m.bp > 0) pressure[m.type] += t.usage * share * (m.bp >= 80 ? 1 : 0.6);
    }
  }
  const total = Object.values(pressure).reduce((a, b) => a + b, 0) || 1;
  for (const k of Object.keys(pressure)) pressure[k] /= total;

  const rolesOf = new Map<string, Set<Role>>();
  for (const m of meta.mons) rolesOf.set(m.id, computeRoles(dex, m));

  return { dex, meta, byId, mates, answers, threats, typePressure: pressure, rolesOf };
}

function computeRoles(dex: Dex, m: MonStats): Set<Role> {
  const roles = new Set<Role>();
  const common = new Set(m.moves.filter(([, s]) => s >= MOVE_SHARE_FOR_ROLE).map(([id]) => id));
  for (const [role, list] of Object.entries(ROLE_MOVES) as [Role, string[]][]) {
    if (list.some((mv) => common.has(mv))) roles.add(role);
  }
  for (const id of common) {
    const mv = dex.moves[id];
    if (mv && mv.pri > 0 && mv.bp > 0) roles.add("priority");
  }
  const sp = dex.pokemon[m.id];
  const scarf = m.items.find(([i]) => i === "choicescarf")?.[1] ?? 0;
  if ((sp && sp.stats.spe >= 100) || scarf >= 0.3) roles.add("speed");
  if (m.abilities.some(([a, s]) => WEATHER_SETTERS[a] && s >= 0.3)) roles.add("weather");
  return roles;
}

// --- matchup helpers ------------------------------------------------------------------------

export function topAbility(m: MonStats | undefined): string | undefined {
  return m?.abilities[0]?.[0];
}

/** Damage multiplier of an attacking type against a Pokemon (types + its most common ability). */
export function defMult(ix: Index, id: string, atk: string): number {
  const sp = ix.dex.pokemon[id];
  if (!sp) return 1;
  let m = 1;
  for (const t of sp.types) m *= ix.dex.chart[atk]?.[t] ?? 1;
  const ab = topAbility(ix.byId.get(id));
  const mod = ab ? ABILITY_DEFENSE[ab]?.[atk] : undefined;
  if (mod !== undefined) m = mod === 0 ? 0 : m * mod;
  return m;
}

function lift(ix: Index, a: string, b: string): number {
  const ab = ix.mates.get(a)?.get(b);
  const ba = ix.mates.get(b)?.get(a);
  const vals = [ab, ba].filter((v): v is number => v !== undefined);
  // Not in either top-40 list: they are paired less than the usual partners, treat as mildly negative.
  if (!vals.length) return 0.8;
  const raw = vals.reduce((x, y) => x + y, 0) / vals.length;
  // Niche cores (rain partners, say) show huge lifts because they only appear together. Shrink the lift
  // toward 1 when either Pokemon is rare, so a niche core wins only when the user asks for it.
  const rarer = Math.min(ix.byId.get(a)?.usage ?? 0, ix.byId.get(b)?.usage ?? 0);
  const trust = Math.sqrt(Math.min(1, rarer / 0.06));
  return 1 + (raw - 1) * trust;
}

/** Score in 0..1 for how reliably \`answer\` beats \`threat\` (0 if the data has no answer). */
function answerScore(ix: Index, threat: string, answer: string): number {
  return ix.answers.get(threat)?.get(answer) ?? 0;
}

// --- team-level measurements ----------------------------------------------------------------

interface TeamState {
  ids: string[];
  /** threat id -> product of (1 - answer score) over the team */
  miss: Map<string, number>;
  defensePenalty: number;
  roles: Set<Role>;
}

function threatWeights(ix: Index, intent: Intent): Map<string, number> {
  const w = new Map<string, number>();
  for (const t of ix.threats) w.set(t.id, t.usage);
  for (const id of intent.beat) w.set(id, (w.get(id) ?? ix.byId.get(id)?.usage ?? 0.05) * 5 + 0.2);
  return w;
}

function defensePenalty(ix: Index, ids: string[]): number {
  let pen = 0;
  for (const type of ix.dex.types) {
    let weak = 0;
    let resist = 0;
    for (const id of ids) {
      const m = defMult(ix, id, type);
      if (m > 1) weak += m >= 4 ? 1.5 : 1;
      else if (m < 1) resist += 1;
    }
    const stack = Math.max(0, weak - resist - 0.5);
    pen += Math.pow(stack, 1.6) * (0.3 + 6 * ix.typePressure[type]);
  }
  return pen;
}

function stateOf(ix: Index, ids: string[], weights: Map<string, number>): TeamState {
  const miss = new Map<string, number>();
  for (const t of weights.keys()) {
    let p = 1;
    for (const id of ids) p *= 1 - answerScore(ix, t, id);
    miss.set(t, p);
  }
  const roles = new Set<Role>();
  for (const id of ids) ix.rolesOf.get(id)?.forEach((r) => roles.add(r));
  return { ids, miss, defensePenalty: defensePenalty(ix, ids), roles };
}

// --- eligibility ------------------------------------------------------------------------------

export function eligible(ix: Index, id: string, team: string[], intent: Intent): boolean {
  const sp = ix.dex.pokemon[id];
  if (!sp || team.includes(id) || intent.exclude.includes(id)) return false;
  // Species clause: one of each base species (e.g. only one Ogerpon form).
  if (team.some((t) => ix.dex.pokemon[t]?.base === sp.base)) return false;
  if (intent.monotype && !sp.types.includes(intent.monotype)) return false;
  return true;
}

// --- scoring a candidate ----------------------------------------------------------------------

const W = { synergy: 0.9, threats: 4.5, defense: 0.6, role: 0.22, usage: 0.35 };

function name(ix: Index, id: string) {
  return ix.dex.pokemon[id]?.name ?? id;
}
const pct = (x: number) => \`\${Math.round(x * 100)}%\`;

function archetypeFit(ix: Index, id: string, team: TeamState, a: Archetype): { score: number; why?: string } {
  if (a === "none" || a === "balance") return { score: 0 };
  const m = ix.byId.get(id)!;
  const sp = ix.dex.pokemon[id];
  const abil = topAbility(m) ?? "";
  if (a === "rain" || a === "sun" || a === "sand" || a === "snow") {
    const hasSetter = team.ids.some((t) => WEATHER_SETTERS[topAbility(ix.byId.get(t)) ?? ""] === a);
    if (WEATHER_SETTERS[abil] === a) {
      return { score: hasSetter ? 0.1 : 3, why: \`\${hasSetter ? "Second" : "Sets"} \${a} with \${ix.dex.abilities[abil] ?? abil}\` };
    }
    if (WEATHER_ABUSERS[abil] === a) return { score: 0.6, why: \`\${ix.dex.abilities[abil] ?? abil} thrives in \${a}\` };
    const wt = WEATHER_TYPES[a];
    if (wt && sp.types.includes(wt)) return { score: 0.3, why: \`\${wt} attacks are boosted in \${a}\` };
    if (wt && m.moves.some(([mv, s]) => s > 0.4 && ix.dex.moves[mv]?.type === wt && ix.dex.moves[mv]?.bp > 0)) {
      return { score: 0.15 };
    }
    // Weathers fight each other: penalise other setters.
    if (WEATHER_SETTERS[abil]) return { score: -1.2, why: \`Its \${ix.dex.abilities[abil]} would overwrite your \${a}\` };
    return { score: -0.1 };
  }
  const roles = ix.rolesOf.get(id)!;
  if (a === "trickroom") {
    const hasSetter = team.ids.some((t) => ix.rolesOf.get(t)?.has("trickroom"));
    if (roles.has("trickroom")) return { score: hasSetter ? 0.3 : 3, why: "Sets Trick Room" };
    if (sp.stats.spe <= 50) return { score: 0.6, why: \`Base \${sp.stats.spe} Speed moves first under Trick Room\` };
    if (sp.stats.spe >= 95) return { score: -0.6 };
    return { score: 0 };
  }
  if (a === "hyperoffense") {
    let s = 0;
    if (roles.has("setup")) s += 0.4;
    if (sp.stats.spe >= 100) s += 0.3;
    if (roles.has("hazards") && !team.roles.has("hazards")) s += 0.4;
    if (roles.has("recovery") && !roles.has("setup")) s -= 0.2;
    return { score: s, why: s > 0.3 ? "Fast and aggressive, built for hyper offense" : undefined };
  }
  if (a === "stall") {
    let s = 0;
    if (roles.has("recovery")) s += 0.6;
    if (roles.has("status")) s += 0.2;
    if (roles.has("hazards")) s += 0.2;
    const bulk = sp.stats.hp + sp.stats.def + sp.stats.spd;
    if (bulk >= 300) s += 0.3;
    if (!roles.has("recovery")) s -= 0.4;
    return { score: s, why: s > 0.4 ? "Bulky with reliable recovery, fits stall" : undefined };
  }
  return { score: 0 };
}

export function scoreCandidate(ix: Index, team: TeamState, id: string, intent: Intent, weights: Map<string, number>): Suggestion {
  const m = ix.byId.get(id)!;
  const sp = ix.dex.pokemon[id];
  const reasons: Reason[] = [];

  // Synergy: average log-lift with current members.
  let synergy = 0;
  if (team.ids.length) {
    const lifts = team.ids.map((t) => [t, lift(ix, id, t)] as const);
    synergy = lifts.reduce((a, [, l]) => a + Math.log(l), 0) / lifts.length;
    synergy = Math.max(-1, Math.min(1.2, synergy));
    const best = [...lifts].sort((a, b) => b[1] - a[1])[0];
    if (best[1] >= 1.3) {
      reasons.push({ kind: "synergy", text: \`Top players pair it with \${name(ix, best[0])} \${best[1].toFixed(1)}× more than chance\`, weight: W.synergy * Math.log(best[1]) });
    }
  }

  // Threat coverage gain.
  let gain = 0;
  let totalW = 0;
  const newlyAnswered: [string, number][] = [];
  for (const [t, w] of weights) {
    totalW += w;
    if (t === id) continue;
    const before = team.miss.get(t) ?? 1;
    const s = answerScore(ix, t, id);
    if (!s) continue;
    const after = before * (1 - s);
    gain += w * (before - after);
    if (before > 0.45 && s >= 0.55) newlyAnswered.push([t, w * (before - after)]);
  }
  const threats = totalW ? gain / totalW : 0;
  if (newlyAnswered.length) {
    newlyAnswered.sort((a, b) => b[1] - a[1]);
    const names = newlyAnswered.slice(0, 3).map(([t]) => name(ix, t));
    const targeted = newlyAnswered.filter(([t]) => intent.beat.includes(t)).map(([t]) => name(ix, t));
    reasons.push({
      kind: "threat",
      text: targeted.length
        ? \`Answers \${targeted.join(" and ")}, which you asked to beat\`
        : \`Answers \${names.join(", ")}, which your team struggles with\`,
      weight: W.threats * threats,
    });
  }

  // Defensive delta.
  const after = defensePenalty(ix, [...team.ids, id]);
  const defense = team.ids.length ? (team.defensePenalty - after) / (1 + team.defensePenalty) : 0;
  if (team.ids.length) {
    const patched = ix.dex.types
      .filter((ty) => {
        const weak = team.ids.filter((t) => defMult(ix, t, ty) > 1).length;
        const res = team.ids.filter((t) => defMult(ix, t, ty) < 1).length;
        return weak >= 2 && weak > res && defMult(ix, id, ty) < 1;
      })
      .sort((a, b) => ix.typePressure[b] - ix.typePressure[a]);
    if (patched.length) {
      reasons.push({ kind: "defense", text: \`Covers your \${patched.slice(0, 3).join(", ")} weakness\${patched.length > 1 ? "es" : ""}\`, weight: W.defense * Math.max(defense, 0.1) });
    }
    const stacked = ix.dex.types.filter((ty) => {
      const weak = team.ids.filter((t) => defMult(ix, t, ty) > 1).length;
      return weak >= 2 && defMult(ix, id, ty) > 1 && ix.typePressure[ty] > 0.04;
    });
    if (stacked.length) reasons.push({ kind: "warning", text: \`Adds to your \${stacked.slice(0, 2).join(" and ")} weakness\`, weight: -0.1 });
  }

  // Roles filled.
  const myRoles = ix.rolesOf.get(id)!;
  const filled = CORE_ROLES.filter((r) => myRoles.has(r) && !team.roles.has(r));
  const roles = filled.length * (team.ids.length >= 2 ? 1 : 0.5);
  if (filled.length) {
    const detail = filled.map((r) => {
      const list = ROLE_MOVES[r];
      const mv = list && m.moves.find(([mv, s]) => list.includes(mv) && s >= MOVE_SHARE_FOR_ROLE);
      return mv ? \`\${ix.dex.moves[mv[0]].name} (\${pct(mv[1])} of sets)\` : ROLE_LABEL[r].toLowerCase();
    });
    reasons.push({ kind: "role", text: \`Brings \${detail.join(", ")}\`, weight: W.role * filled.length });
  }

  // Usage / viability.
  const usage = Math.max(0, Math.log(m.usage / 0.004) / Math.log(0.35 / 0.004));
  if (m.usage >= 0.08) reasons.push({ kind: "usage", text: \`On \${pct(m.usage)} of \${ix.meta.label} teams\`, weight: W.usage * usage * 0.5 });

  // What the user asked for.
  let intentScore = 0;
  const fit = archetypeFit(ix, id, team, intent.archetype);
  intentScore += fit.score;
  if (fit.why) reasons.push({ kind: fit.score >= 0 ? "intent" : "warning", text: fit.why, weight: Math.abs(fit.score) });
  const preferred = sp.types.filter((t) => intent.preferTypes.includes(t));
  if (preferred.length) {
    intentScore += 0.5;
    reasons.push({ kind: "intent", text: \`\${preferred.join("/")} type, as you asked\`, weight: 0.5 });
  }
  if (sp.types.some((t) => intent.avoidTypes.includes(t))) intentScore -= 1;

  const parts = {
    synergy: W.synergy * synergy,
    threats: W.threats * threats,
    defense: W.defense * defense,
    roles: W.role * roles,
    usage: W.usage * usage,
    intent: intentScore,
  };
  const score = Object.values(parts).reduce((a, b) => a + b, 0);
  reasons.sort((a, b) => b.weight - a.weight);
  return { id, score, parts, reasons };
}

// --- public API ----------------------------------------------------------------------------

export function suggest(ix: Index, team: string[], intent: Intent, limit = 10): Suggestion[] {
  const weights = threatWeights(ix, intent);
  const state = stateOf(ix, team, weights);
  return ix.meta.mons
    .filter((m) => eligible(ix, m.id, team, intent))
    .map((m) => scoreCandidate(ix, state, m.id, intent, weights))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Fill the team to six with a beam search: at each step keep the best few partial teams,
 * extend each with its best candidates, and keep the teams whose final report rates highest.
 */
export function complete(ix: Index, team: string[], intent: Intent, beam = 6, branch = 8): string[] {
  const seed = [...team];
  for (const id of intent.include) if (!seed.includes(id) && seed.length < 6 && eligible(ix, id, seed, { ...intent, exclude: [] })) seed.push(id);
  let frontier: { ids: string[]; score: number }[] = [{ ids: seed, score: 0 }];
  while (frontier[0].ids.length < 6) {
    const next = new Map<string, { ids: string[]; score: number }>();
    for (const node of frontier) {
      for (const s of suggest(ix, node.ids, intent, branch)) {
        const ids = [...node.ids, s.id];
        const key = [...ids].sort().join(",");
        const score = node.score + s.score;
        if (!next.has(key) || next.get(key)!.score < score) next.set(key, { ids, score });
      }
    }
    if (!next.size) break;
    frontier = [...next.values()].sort((a, b) => b.score - a.score).slice(0, beam);
  }
  // Pick the finished team that the full report rates best (not just the greedy sum).
  const ranked = frontier
    .map((f) => ({ ids: f.ids, rating: analyze(ix, f.ids, intent).rating + f.score * 0.5 }))
    .sort((a, b) => b.rating - a.rating);
  return ranked[0]?.ids ?? seed;
}

export function analyze(ix: Index, team: string[], intent: Intent): TeamReport {
  const weights = threatWeights(ix, intent);
  const state = stateOf(ix, team, weights);

  const threats: ThreatRow[] = [...weights.keys()].map((t) => {
    let by: [string, number] | null = null;
    for (const id of team) {
      const s = answerScore(ix, t, id);
      if (s > 0 && (!by || s > by[1])) by = [id, s];
    }
    return { id: t, usage: ix.byId.get(t)?.usage ?? 0, coverage: 1 - (state.miss.get(t) ?? 1), by, targeted: intent.beat.includes(t) };
  });
  const totalW = [...weights.values()].reduce((a, b) => a + b, 0) || 1;
  const threat = threats.reduce((a, r) => a + (weights.get(r.id) ?? 0) * r.coverage, 0) / totalW;

  const weakness = ix.dex.types.map((type) => {
    const mults = team.map((id) => defMult(ix, id, type));
    return { type, mults, weak: mults.filter((m) => m > 1).length, resist: mults.filter((m) => m < 1).length, pressure: ix.typePressure[type] };
  });
  const worst = defensePenalty(ix, []) + 8;
  const defense = team.length ? Math.max(0, 1 - state.defensePenalty / worst) : 0;

  const roleMap = Object.fromEntries((Object.keys(ROLE_LABEL) as Role[]).map((r) => [r, team.filter((id) => ix.rolesOf.get(id)?.has(r))])) as Record<Role, string[]>;
  const missingRoles = CORE_ROLES.filter((r) => !roleMap[r].length);
  const roles = team.length ? 1 - missingRoles.length / CORE_ROLES.length : 0;

  let synergy = 0;
  let pairs = 0;
  for (let i = 0; i < team.length; i++) for (let j = i + 1; j < team.length; j++) {
    synergy += Math.log(lift(ix, team[i], team[j]));
    pairs++;
  }
  synergy = pairs ? synergy / pairs : 0;
  const synergyN = 1 / (1 + Math.exp(-3 * synergy));

  let physical = 0;
  let special = 0;
  for (const id of team) {
    const m = ix.byId.get(id);
    if (!m) continue;
    for (const [mv, s] of m.moves) {
      const info = ix.dex.moves[mv];
      if (!info || info.bp === 0) continue;
      if (info.cat === "Physical") physical += s;
      if (info.cat === "Special") special += s;
    }
  }

  const fill = team.length / 6;
  const rating = Math.round(100 * fill * (0.42 * threat + 0.25 * defense + 0.18 * roles + 0.15 * synergyN));
  return { rating, threat, defense, roles, synergy: synergyN, threats: threats.sort((a, b) => b.usage - a.usage), weakness, roleMap, missingRoles, physical, special };
}

export const roleLabel = (r: Role) => ROLE_LABEL[r];
export const CORE = CORE_ROLES;
`,p=`// Turns a plain-English request into an Intent without any AI: a fast fallback when there's no API key,
// and the safety net when the AI is unavailable.

import type { Archetype, Dex, Intent, Meta } from "./types";
import { EMPTY_INTENT } from "./types";

const ARCHETYPE_WORDS: [RegExp, Archetype][] = [
  [/\\brain\\b/i, "rain"],
  [/\\b(sun|harsh sunlight)\\b/i, "sun"],
  [/\\b(sand|sandstorm)\\b/i, "sand"],
  [/\\b(snow|hail)\\b/i, "snow"],
  [/\\btrick\\s*room\\b|\\btr\\b/i, "trickroom"],
  [/\\bhyper\\s*offen[cs]e\\b|\\bho\\b/i, "hyperoffense"],
  [/\\bstall\\b/i, "stall"],
  [/\\bbalance[d]?\\b|\\bbulky offen[cs]e\\b/i, "balance"],
];

const NEGATION = /\\b(no|not|never|without|exclude|except|avoid|ban|skip|hate)\\b|\\b(don['’]?t|do not)\\b/i;
const BEAT = /\\b(beat|beats|counter|counters|check|checks|handle|handles|stop|stops|vs\\.?|versus|against|deal with|answer)\\b/i;

const toID = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Names the parser can recognise: full names, base names when unambiguous, and common nicknames. */
function nameTable(dex: Dex, meta: Meta): [string, string][] {
  const table: [string, string][] = [];
  const baseCount = new Map<string, number>();
  for (const m of meta.mons) {
    const b = dex.pokemon[m.id].base;
    baseCount.set(b, (baseCount.get(b) ?? 0) + 1);
  }
  for (const m of meta.mons) {
    const sp = dex.pokemon[m.id];
    table.push([sp.name.toLowerCase(), m.id]);
    // "Landorus" alone means the most-used Landorus form.
    if (sp.forme && !table.some(([n]) => n === sp.base)) {
      const best = meta.mons.find((x) => dex.pokemon[x.id].base === sp.base);
      if (best && (baseCount.get(sp.base) ?? 0) >= 1) table.push([dex.pokemon[best.id].name.split("-")[0].toLowerCase(), best.id]);
    }
    if (sp.forme) table.push([\`\${sp.forme} \${sp.name.split("-")[0]}\`.toLowerCase(), m.id]); // "therian landorus"
  }
  // Longest names first, so "iron valiant" wins over a shorter overlap.
  return table.sort((a, b) => b[0].length - a[0].length);
}

export function parseIntent(text: string, dex: Dex, meta: Meta): Intent {
  const intent: Intent = { ...EMPTY_INTENT, include: [], exclude: [], preferTypes: [], avoidTypes: [], beat: [], summary: text.trim() };
  if (!text.trim()) return intent;

  for (const [re, a] of ARCHETYPE_WORDS) {
    if (re.test(text)) {
      intent.archetype = a;
      break;
    }
  }

  // Split into clauses so "rain team, no Pelipper, beats Kingambit" assigns each part correctly.
  const clauses = text.split(/[,;.!?]|\\bbut\\b|\\bwith\\b/i).map((c) => c.trim()).filter(Boolean);
  const names = nameTable(dex, meta);
  const lowerTypes = dex.types.map((t) => [t.toLowerCase(), t] as const);
  const mono = /\\bmono\\s*-?\\s*(\\w+)/i.exec(text);
  if (mono) {
    const t = lowerTypes.find(([l]) => l === mono[1].toLowerCase());
    if (t) intent.monotype = t[1];
  }

  for (const clause of clauses) {
    const c = \` \${clause.toLowerCase()} \`;
    const negated = NEGATION.test(clause);
    const beat = BEAT.test(clause);
    const seen = new Set<string>();
    let rest = c;
    for (const [n, id] of names) {
      const at = rest.indexOf(n);
      if (at < 0 || seen.has(id)) continue;
      const before = rest[at - 1];
      const after = rest[at + n.length];
      if (/[a-z0-9]/.test(before ?? " ") || /[a-z0-9]/.test(after ?? " ")) continue;
      seen.add(id);
      rest = rest.slice(0, at) + " ".repeat(n.length) + rest.slice(at + n.length);
      if (beat) intent.beat.push(id);
      else if (negated) intent.exclude.push(id);
      else intent.include.push(id);
    }
    for (const [l, t] of lowerTypes) {
      if (!new RegExp(\`\\\\b\${l}\\\\b\`).test(c) || t === intent.monotype) continue;
      if (negated) intent.avoidTypes.push(t);
      else if (!beat) intent.preferTypes.push(t);
    }
  }
  // Weather words double as type words ("rain" isn't a type, but "fire" for sun is not implied).
  intent.include = [...new Set(intent.include)].slice(0, 6);
  intent.exclude = [...new Set(intent.exclude)];
  intent.beat = [...new Set(intent.beat)];
  intent.preferTypes = [...new Set(intent.preferTypes)];
  intent.avoidTypes = [...new Set(intent.avoidTypes)];
  void toID;
  return intent;
}
`,m=`// The user's Anthropic API key, kept only in this browser's localStorage.
const KEY_STORAGE = "pto.anthropicKey";
export const getKey = () => localStorage.getItem(KEY_STORAGE) ?? "";
export const setKey = (k: string) => (k ? localStorage.setItem(KEY_STORAGE, k.trim()) : localStorage.removeItem(KEY_STORAGE));
`,h=`// The meta map: the whole tier as a graph. Pokémon that top players pair more often than chance are
// joined, a force layout pulls those pairs together, and label propagation names the cores that emerge.
// Pure and deterministic so it can be tested; the component only animates it.

import { WEATHER_ABUSERS, WEATHER_SETTERS, type Index } from "./engine";

export interface MapNode {
  id: string;
  usage: number;
  r: number;
  cluster: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface MapEdge {
  a: number;
  b: number;
  lift: number;
  /** 0..1 spring strength */
  w: number;
}

export interface Core {
  id: number;
  label: string;
  members: string[];
  color: string;
}

export interface MetaGraph {
  nodes: MapNode[];
  edges: MapEdge[];
  cores: Core[];
  /** node index -> [neighbour index, lift] sorted by lift */
  adj: [number, number][][];
  byId: Map<string, number>;
}

/** Each Pokémon keeps its strongest partnerships only; the rest is noise for a picture. */
const MATES_PER_MON = 4;
/** Paired at least this many times more often than chance. */
const MIN_LIFT = 1.4;
const CORE_COLORS = ["#3ee6ff", "#8b6cff", "#ff7a3d", "#35e08a", "#ff5c9a", "#ffc84a", "#4d9bff", "#d9b05c", "#b35ccf", "#7fe3e0"];

export function buildGraph(ix: Index): MetaGraph {
  const mons = ix.meta.mons;
  const byId = new Map(mons.map((m, i) => [m.id, i]));
  const maxUsage = mons[0]?.usage ?? 1;

  // Edges: each Pokémon's top partners by lift, merged both ways. Lift alone favours rare pairs, so a
  // partner must also be a real part of the tier (in the top half of usage, or the pair is mutual).
  const pairs = new Map<string, number>();
  for (const m of mons) {
    const top = m.mates
      .filter(([id, l]) => byId.has(id) && id !== m.id && l >= MIN_LIFT)
      .sort((p, q) => q[1] - p[1])
      .slice(0, MATES_PER_MON);
    for (const [id, l] of top) {
      const key = m.id < id ? \`\${m.id}|\${id}\` : \`\${id}|\${m.id}\`;
      pairs.set(key, Math.max(pairs.get(key) ?? 0, l));
    }
  }
  const maxLog = Math.log(Math.max(...pairs.values(), 2));
  const edges: MapEdge[] = [...pairs].map(([k, lift]) => {
    const [a, b] = k.split("|");
    return { a: byId.get(a)!, b: byId.get(b)!, lift, w: Math.min(1, Math.log(lift) / maxLog) };
  });

  const adj: [number, number][][] = mons.map(() => []);
  for (const e of edges) {
    adj[e.a].push([e.b, e.lift]);
    adj[e.b].push([e.a, e.lift]);
  }
  for (const list of adj) list.sort((p, q) => q[1] - p[1]);

  // Cores: label propagation weighted by lift only (weighting by usage lets popular Pokémon swallow niche
  // cores like rain), visiting the most-used Pokémon first so results are stable.
  const label = mons.map((_, i) => i);
  for (let round = 0; round < 20; round++) {
    let changed = 0;
    for (let i = 0; i < mons.length; i++) {
      if (!adj[i].length) continue;
      const votes = new Map<number, number>();
      for (const [j, lift] of adj[i]) votes.set(label[j], (votes.get(label[j]) ?? 0) + Math.log(lift));
      let best = label[i];
      let bestV = votes.get(best) ?? 0;
      for (const [l, v] of votes) if (v > bestV + 1e-9 || (Math.abs(v - bestV) < 1e-9 && l < best)) { best = l; bestV = v; }
      if (best !== label[i]) { label[i] = best; changed++; }
    }
    if (!changed) break;
  }

  // Name cores by their two most-used members; tiny groups are left unnamed.
  const groups = new Map<number, number[]>();
  label.forEach((l, i) => groups.set(l, [...(groups.get(l) ?? []), i]));
  const ranked = [...groups.values()].filter((g) => g.length >= 3).sort((p, q) => sum(q, mons) - sum(p, mons));
  const coreOf = new Map<number, number>();
  const cores: Core[] = ranked.map((g, c) => {
    g.forEach((i) => coreOf.set(i, c));
    const top = [...g].sort((p, q) => mons[q].usage - mons[p].usage);
    return {
      id: c,
      label: coreLabel(ix, top.map((i) => mons[i].id)),
      members: top.map((i) => mons[i].id),
      color: CORE_COLORS[c % CORE_COLORS.length],
    };
  });

  // Start each core on its own spoke so the simulation untangles quickly and the same way every time.
  const k = Math.max(cores.length, 1);
  const nodes: MapNode[] = mons.map((m, i) => {
    const c = coreOf.get(i) ?? -1;
    const angle = c >= 0 ? (c / k) * Math.PI * 2 : (i * 2.39996) % (Math.PI * 2);
    const dist = c >= 0 ? 260 + ((i * 37) % 90) : 420 + ((i * 53) % 80);
    const jitter = ((i * 97) % 100) / 100 - 0.5;
    return {
      id: m.id,
      usage: m.usage,
      r: 12 + 26 * Math.sqrt(m.usage / maxUsage),
      cluster: c,
      x: Math.cos(angle + jitter * 0.6) * dist,
      y: Math.sin(angle + jitter * 0.6) * dist,
      vx: 0,
      vy: 0,
    };
  });
  return { nodes, edges, cores, adj, byId };
}

const WEATHER_NAME: Record<string, string> = { rain: "Rain", sun: "Sun", sand: "Sand", snow: "Snow" };

/** "Rain · Pelipper + Barraskewda" when a weather setter anchors the core, else its two most-used members. */
function coreLabel(ix: Index, ids: string[]): string {
  const nameOf = (id: string) => ix.dex.pokemon[id]?.name ?? id;
  // Only a tight core earns an archetype name; a big catch-all group that merely contains a setter doesn't.
  const tight = ids.length <= 14;
  const setter = tight && ids.find((id) => ix.byId.get(id)?.abilities.some(([a, s]) => WEATHER_SETTERS[a] && s >= 0.5));
  if (setter) {
    const kind = WEATHER_SETTERS[ix.byId.get(setter)!.abilities.find(([a]) => WEATHER_SETTERS[a])![0]];
    // A setter alone isn't a weather team: something in the core has to benefit from it.
    const abuser = ids.find((id) => id !== setter && ix.byId.get(id)?.abilities.some(([a, s]) => WEATHER_ABUSERS[a] === kind && s >= 0.3));
    const partner = abuser ?? ids.find((id) => id !== setter);
    if (WEATHER_NAME[kind] && abuser) return \`\${WEATHER_NAME[kind]} · \${nameOf(setter)}\${partner ? \` + \${nameOf(partner)}\` : ""}\`;
  }
  const recovery = ids.filter((id) => ix.rolesOf.get(id)?.has("recovery")).length;
  if (tight && ids.length >= 5 && recovery / ids.length >= 0.6) return \`Stall · \${ids.slice(0, 2).map(nameOf).join(" + ")}\`;
  return ids.slice(0, 2).map(nameOf).join(" + ");
}

const sum = (g: number[], mons: Index["meta"]["mons"]) => g.reduce((a, i) => a + mons[i].usage, 0);

/** One step of the force simulation. Returns the total movement, so callers can stop when it settles. */
export function step(g: MetaGraph, alpha: number): number {
  const n = g.nodes;
  const fx = new Float64Array(n.length);
  const fy = new Float64Array(n.length);
  // Repulsion between every pair, plus a hard push when sprites overlap.
  for (let i = 0; i < n.length; i++) {
    for (let j = i + 1; j < n.length; j++) {
      let dx = n[j].x - n[i].x;
      let dy = n[j].y - n[i].y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 0.01) { dx = (i - j) * 0.1; dy = 0.1; d2 = dx * dx + dy * dy; }
      const d = Math.sqrt(d2);
      const minD = n[i].r + n[j].r + 6;
      // Different cores push apart harder, so each core reads as its own island.
      let f = (n[i].cluster !== n[j].cluster ? 4200 : 2200) / d2;
      if (d < minD) f += (minD - d) * 0.5;
      const ux = dx / d;
      const uy = dy / d;
      fx[i] -= ux * f; fy[i] -= uy * f;
      fx[j] += ux * f; fy[j] += uy * f;
    }
  }
  // Springs: stronger partnerships pull tighter.
  for (const e of g.edges) {
    const a = n[e.a];
    const b = n[e.b];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const rest = a.r + b.r + 40 + 80 * (1 - e.w);
    const f = (d - rest) * 0.02 * (0.3 + e.w);
    fx[e.a] += (dx / d) * f; fy[e.a] += (dy / d) * f;
    fx[e.b] -= (dx / d) * f; fy[e.b] -= (dy / d) * f;
  }
  // Cores attract their own members; gravity keeps everything on screen.
  const cx = new Map<number, [number, number, number]>();
  for (const p of n) if (p.cluster >= 0) {
    const c = cx.get(p.cluster) ?? [0, 0, 0];
    cx.set(p.cluster, [c[0] + p.x, c[1] + p.y, c[2] + 1]);
  }
  let moved = 0;
  n.forEach((p, i) => {
    const c = p.cluster >= 0 ? cx.get(p.cluster) : undefined;
    if (c) { fx[i] += (c[0] / c[2] - p.x) * 0.03; fy[i] += (c[1] / c[2] - p.y) * 0.03; }
    fx[i] -= p.x * 0.006;
    fy[i] -= p.y * 0.006;
    p.vx = (p.vx + fx[i] * alpha) * 0.6;
    p.vy = (p.vy + fy[i] * alpha) * 0.6;
    p.x += p.vx;
    p.y += p.vy;
    moved += Math.abs(p.vx) + Math.abs(p.vy);
  });
  return moved;
}

/** Run the layout to rest (used for reduced motion, tests, and as the animation's end state). */
export function settle(g: MetaGraph, ticks = 300): MetaGraph {
  for (let t = 0; t < ticks; t++) step(g, alphaAt(t, ticks));
  return g;
}

export const alphaAt = (t: number, total: number) => 1 - 0.9 * (t / total);

export function bounds(g: MetaGraph, pad = 40): { x: number; y: number; w: number; h: number } {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of g.nodes) {
    x0 = Math.min(x0, p.x - p.r); y0 = Math.min(y0, p.y - p.r);
    x1 = Math.max(x1, p.x + p.r); y1 = Math.max(y1, p.y + p.r);
  }
  if (!isFinite(x0)) return { x: -400, y: -300, w: 800, h: 600 };
  return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
}

export interface LabelBox { id: number; label: string; color: string; members: string[]; x: number; y: number }

/** Put each core's name above its members, nudging labels up until they stop overlapping. */
export function placeLabels(g: MetaGraph, fontSize = 15): LabelBox[] {
  const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
  const out: LabelBox[] = [];
  const order = [...g.cores].sort((a, b) => b.members.length - a.members.length);
  for (const c of order) {
    const ms = c.members.map((id) => g.nodes[g.byId.get(id)!]);
    const x = ms.reduce((a, p) => a + p.x, 0) / ms.length;
    let y = Math.min(...ms.map((p) => p.y - p.r)) - 12;
    const half = (c.label.length * fontSize * 0.58) / 2;
    for (let tries = 0; tries < 12; tries++) {
      const hit = placed.find((b) => x - half < b.x1 && x + half > b.x0 && y - fontSize < b.y1 && y + 4 > b.y0);
      if (!hit) break;
      y = hit.y0 - 4;
    }
    placed.push({ x0: x - half, x1: x + half, y0: y - fontSize, y1: y + 4 });
    out.push({ id: c.id, label: c.label, color: c.color, members: c.members, x, y });
  }
  return out;
}
`,g=`// Showdown team export ("paste" format) and shareable links.

import type { Dex, Meta, MonStats, StatId } from "./types";

const STAT_LABEL: Record<StatId, string> = { hp: "HP", atk: "Atk", def: "Def", spa: "SpA", spd: "SpD", spe: "Spe" };
const STAT_ORDER: StatId[] = ["hp", "atk", "def", "spa", "spd", "spe"];

function evLine(evs: Partial<Record<StatId, number>>): string {
  return STAT_ORDER.filter((s) => evs[s]).map((s) => \`\${evs[s]} \${STAT_LABEL[s]}\`).join(" / ");
}

/** "Jolly:252/4/0/0/0/252" -> nature and EVs */
function parseSpread(spread?: string): { nature?: string; evs?: Partial<Record<StatId, number>> } {
  if (!spread) return {};
  const [nature, nums] = spread.split(":");
  const vals = nums?.split("/").map(Number) ?? [];
  return { nature, evs: Object.fromEntries(STAT_ORDER.map((s, i) => [s, vals[i] ?? 0])) };
}

export function exportMon(dex: Dex, m: MonStats): string {
  const sp = dex.pokemon[m.id];
  const set = m.set;
  const item = set?.item ?? (m.items[0] && dex.items[m.items[0][0]]);
  const ability = set?.ability ?? (m.abilities[0] && dex.abilities[m.abilities[0][0]]);
  const tera = set?.tera ?? m.tera[0]?.[0];
  const spread = parseSpread(m.spread);
  const nature = set?.nature ?? spread.nature;
  const evs = set?.evs ?? spread.evs;
  const moves = set?.moves?.length ? set.moves : m.moves.slice(0, 4).map(([id]) => dex.moves[id]?.name ?? id);
  const lines = [\`\${sp.name}\${item ? \` @ \${item}\` : ""}\`];
  if (ability) lines.push(\`Ability: \${ability}\`);
  if (tera) lines.push(\`Tera Type: \${tera[0].toUpperCase()}\${tera.slice(1)}\`);
  if (evs && evLine(evs)) lines.push(\`EVs: \${evLine(evs)}\`);
  if (nature) lines.push(\`\${nature} Nature\`);
  for (const mv of moves.slice(0, 4)) lines.push(\`- \${mv}\`);
  return lines.join("\\n");
}

export function exportTeam(dex: Dex, meta: Meta, team: string[]): string {
  const by = new Map(meta.mons.map((m) => [m.id, m]));
  return team.map((id) => by.get(id)).filter((m): m is MonStats => !!m).map((m) => exportMon(dex, m)).join("\\n\\n");
}

// Shareable state lives in the URL hash: #f=gen9ou&t=greattusk,gholdengo&q=rain%20team
export interface Shared {
  format?: string;
  team?: string[];
  query?: string;
}

export function readHash(): Shared {
  const p = new URLSearchParams(location.hash.slice(1));
  return {
    format: p.get("f") ?? undefined,
    team: p.get("t")?.split(",").filter(Boolean),
    query: p.get("q") ?? undefined,
  };
}

export function writeHash(s: Shared) {
  const p = new URLSearchParams();
  if (s.format) p.set("f", s.format);
  if (s.team?.length) p.set("t", s.team.join(","));
  if (s.query) p.set("q", s.query);
  history.replaceState(null, "", \`#\${p.toString()}\`);
}

export function spriteUrl(dex: Dex, id: string, style: "home" | "gen5" = "home"): string {
  const sp = dex.pokemon[id];
  const base = sp?.base ?? id;
  const forme = sp?.forme ? \`-\${sp.forme.toLowerCase().replace(/[^a-z0-9]/g, "")}\` : "";
  const dir = style === "home" ? "home-centered" : "gen5";
  return \`https://play.pokemonshowdown.com/sprites/\${dir}/\${base}\${forme}.png\`;
}
`,_=`// Shapes of the files written by scripts/build-data.mjs, plus the engine's own types.

export type StatId = "hp" | "atk" | "def" | "spa" | "spd" | "spe";
export type Stats = Record<StatId, number>;

export interface Species {
  name: string;
  num: number;
  types: string[];
  stats: Stats;
  abilities: string[];
  tier?: string;
  base: string;
  forme: string | null;
}

export interface MoveInfo {
  name: string;
  type: string;
  cat: "Physical" | "Special" | "Status";
  bp: number;
  pri: number;
}

export interface FormatInfo {
  id: string;
  label: string;
  cutoff: number;
  battles: number;
  mons: number;
}

export interface Dex {
  month: string;
  builtAt: string;
  types: string[];
  /** chart[attacking][defending] = multiplier */
  chart: Record<string, Record<string, number>>;
  formats: FormatInfo[];
  pokemon: Record<string, Species>;
  moves: Record<string, MoveInfo>;
  items: Record<string, string>;
  abilities: Record<string, string>;
}

/** [id, share of this Pokemon's sets] */
export type Share = [string, number];

export interface AnalysisSet {
  name: string;
  moves?: string[];
  item?: string;
  ability?: string;
  nature?: string;
  evs?: Partial<Stats>;
  tera?: string;
}

export interface MonStats {
  id: string;
  usage: number;
  moves: Share[];
  items: Share[];
  abilities: Share[];
  spread?: string;
  tera: Share[];
  /** [teammate, lift]: how much more often top players pair them than chance */
  mates: [string, number][];
  /** [opponent, score]: opponents that beat this Pokemon (Smogon's p - 4d) */
  answers: [string, number][];
  set?: AnalysisSet;
}

export interface Meta {
  id: string;
  label: string;
  month: string;
  cutoff: number;
  battles: number;
  threats: number;
  mons: MonStats[];
}

export type Archetype =
  | "rain"
  | "sun"
  | "sand"
  | "snow"
  | "trickroom"
  | "hyperoffense"
  | "balance"
  | "stall"
  | "none";

/** What the user asked for, from the AI parser or the built-in keyword parser. */
export interface Intent {
  archetype: Archetype;
  include: string[];
  exclude: string[];
  preferTypes: string[];
  avoidTypes: string[];
  /** Threats the team must handle well */
  beat: string[];
  /** Monotype: the one type every member must share */
  monotype: string | null;
  summary: string;
}

export const EMPTY_INTENT: Intent = {
  archetype: "none",
  include: [],
  exclude: [],
  preferTypes: [],
  avoidTypes: [],
  beat: [],
  monotype: null,
  summary: "",
};

export type Role =
  | "hazards"
  | "removal"
  | "pivot"
  | "speed"
  | "priority"
  | "setup"
  | "recovery"
  | "status"
  | "weather"
  | "trickroom";

export interface Reason {
  kind: "synergy" | "threat" | "defense" | "role" | "usage" | "intent" | "warning";
  text: string;
  weight: number;
}

export interface Suggestion {
  id: string;
  score: number;
  parts: { synergy: number; threats: number; defense: number; roles: number; usage: number; intent: number };
  reasons: Reason[];
}

export interface ThreatRow {
  id: string;
  usage: number;
  /** 0..1, chance at least one member answers it */
  coverage: number;
  /** best answer on the team and its score */
  by: [string, number] | null;
  targeted: boolean;
}

export interface TeamReport {
  rating: number;
  threat: number;
  defense: number;
  roles: number;
  synergy: number;
  threats: ThreatRow[];
  /** per attacking type: multiplier for each member, plus counts */
  weakness: { type: string; mults: number[]; weak: number; resist: number; pressure: number }[];
  roleMap: Record<Role, string[]>;
  missingRoles: Role[];
  physical: number;
  special: number;
}
`,v=`import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
`,y=e(),b=t(),x=`./`,S=Object.assign({"../museum/exhibit-001-poketeamcalculator-2019/PokeTeamCalculator/src/edu/miracosta/cs113/MatrixGraph.java":n,"../museum/exhibit-001-poketeamcalculator-2019/PokeTeamCalculator/src/edu/miracosta/cs113/PokeTeam.java":r,"../museum/exhibit-001-poketeamcalculator-2019/PokeTeamCalculator/src/edu/miracosta/cs113/Pokemon.java":i,"../museum/exhibit-001-poketeamcalculator-2019/PokeTeamCalculator/src/edu/miracosta/cs113/PokemonTeamBuilder.java":a,"../museum/exhibit-001-poketeamcalculator-2019/PokeTeamCalculator/src/edu/miracosta/cs113/TypeRatioGenerator.java":o}),C=Object.assign({"../museum/exhibit-001-poketeamcalculator-2019/PokeTeamCalculator/PokeData.txt":s,"../museum/exhibit-001-poketeamcalculator-2019/PokeTeamCalculator/pokeTypeWeaknessChart.txt":c}),w=Object.assign({"./App.tsx":l,"./MetaMap.tsx":u,"./lib/ai.ts":d,"./lib/engine.ts":f,"./lib/intent.ts":p,"./lib/key.ts":m,"./lib/metamap.ts":h,"./lib/showdown.ts":g,"./lib/types.ts":_,"./main.tsx":v}),T=e=>e.split(`
`).filter(e=>e.trim()).length,E=Object.values(S).reduce((e,t)=>e+T(t),0),D=Object.keys(S).length,O=Object.values(S).reduce((e,t)=>e+(t.match(/TODO/g)?.length??0),0),k=Object.entries(C).find(([e])=>e.endsWith(`PokeData.txt`))?.[1]??``,A=Object.entries(C).find(([e])=>e.endsWith(`pokeTypeWeaknessChart.txt`))?.[1]??``,j=k.split(`
`).filter(e=>/^\d{3}\s/.test(e)&&!e.startsWith(`000`)),M=e=>j.find(t=>t.includes(e))?.replace(/\t+/g,`  `).trim()??``,N=Object.values(w).reduce((e,t)=>e+T(t),0),P=Object.values(S).join(`
`).match(/TODO: FIGURE OUT HOW TO HANDLE THE TEAM HAVING NO POKEMON[^\n]*/)?.[0]??``;function F({dex:e,onExit:t}){(0,y.useEffect)(()=>{window.scrollTo(0,0);let e=e=>e.key===`Escape`&&t();return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[t]);let n=e.formats.reduce((e,t)=>e+t.battles,0),r=[[`Built by`,`2 students, CS 113 final project`],[`Build time`,`2–3 weeks`],[`Platform`,`Java Swing desktop window`],[`Pokémon`,`${j.length}, Generation 1 only`],[`Where the data came from`,`typed in by hand, typos included`],[`Sprites`,`303 bundled PNGs, 56×56`],[`How it picks`,`filter by tier, style and one type, then the lightest edge in a graph`],[`Empty team`,`always Zapdos`],[`Code`,`${E.toLocaleString()} lines of Java in ${D} classes`]],i=[[`Built by`,`1 person and Claude Opus 5.5`],[`Build time`,`≈15 minutes to a working pull request`],[`Platform`,`any browser, free on GitHub Pages`],[`Pokémon`,`${Object.keys(e.pokemon).length} across ${e.formats.length} competitive formats`],[`Where the data came from`,`${n.toLocaleString()} real ladder battles, ${e.month}`],[`Sprites`,`3D renders, loaded live`],[`How it picks`,`synergy, threat coverage, type pressure, roles and usage, then a beam search`],[`Empty team`,`8 ranked starts, each with reasons`],[`Code`,`${N.toLocaleString()} lines of TypeScript, plus a model that reads English`]];return(0,b.jsxs)(`div`,{className:`museum`,children:[(0,b.jsxs)(`div`,{className:`museum-top`,children:[(0,b.jsx)(`button`,{className:`museum-exit`,onClick:t,children:`← Back to 2026`}),(0,b.jsx)(`span`,{children:`Admission free · Please do not lick the exhibits`})]}),(0,b.jsxs)(`header`,{className:`museum-hero`,children:[(0,b.jsx)(`p`,{className:`eyebrow`,children:`The Museum of Ancient Software`}),(0,b.jsxs)(`h1`,{children:[`Exhibit 001`,(0,b.jsx)(`br`,{}),(0,b.jsx)(`em`,{children:`PokeTeamCalculator`})]}),(0,b.jsxs)(`p`,{className:`dates`,children:[`Java Swing · 2018–2019 · on permanent loan from `,(0,b.jsx)(`code`,{children:`museum/exhibit-001-poketeamcalculator-2019/`})]}),(0,b.jsxs)(`div`,{className:`rope`,"aria-hidden":!0,children:[(0,b.jsx)(`span`,{}),(0,b.jsx)(`span`,{})]})]}),(0,b.jsxs)(`section`,{className:`gallery`,children:[(0,b.jsxs)(`figure`,{className:`frame wide`,children:[(0,b.jsx)(`img`,{src:`${x}museum/screenshot-2019.png`,alt:`The 2019 Java app: dropdown menus for six Pokémon and a Make Best Team button`}),(0,b.jsxs)(`figcaption`,{className:`placard`,children:[(0,b.jsx)(`b`,{children:`Untitled (Make Best Team)`}),`, 2019`,(0,b.jsx)(`span`,{children:`Java Swing, default gray. Six dropdown menus, a lock-in button for each, and one big button full of hope.`})]})]}),(0,b.jsxs)(`figure`,{className:`frame`,children:[(0,b.jsx)(`img`,{src:`${x}museum/uml-2019.png`,alt:`UML class diagram of the 2019 app`}),(0,b.jsxs)(`figcaption`,{className:`placard`,children:[(0,b.jsx)(`b`,{children:`Official UML`}),`, 2019`,(0,b.jsx)(`span`,{children:`Five classes and how they fit together. The suggestion engine at its heart was a weighted graph.`})]})]}),(0,b.jsxs)(`figure`,{className:`frame specimen`,children:[(0,b.jsx)(`div`,{className:`sprites-row`,children:[`1L`,`6L`,`25L`,`145L`].map(e=>(0,b.jsx)(`img`,{src:`${x}museum/sprite-${e}.png`,alt:``,width:84,height:84},e))}),(0,b.jsxs)(`figcaption`,{className:`placard`,children:[(0,b.jsx)(`b`,{children:`Four of 303 bundled sprites`}),(0,b.jsx)(`span`,{children:`Shipped inside the app, 56 pixels square. Today's version loads high-resolution renders of every form on demand.`})]})]}),(0,b.jsxs)(`figure`,{className:`frame card zapdos`,children:[(0,b.jsx)(`img`,{src:`${x}museum/sprite-145L.png`,alt:`Zapdos, 2019 sprite`,width:112,height:112}),(0,b.jsx)(`blockquote`,{children:(0,b.jsx)(`code`,{children:`suggestion = allPokemon.get(145);`})}),(0,b.jsxs)(`figcaption`,{className:`placard`,children:[(0,b.jsx)(`b`,{children:`The Zapdos Doctrine`}),(0,b.jsx)(`span`,{children:`In 2019, an empty team got exactly one suggestion, whoever you were and whatever you wanted: Zapdos.`})]})]}),(0,b.jsxs)(`figure`,{className:`frame card ledger`,children:[(0,b.jsx)(`pre`,{children:[M(`Bulbasuar`),M(`Venusuar`),M(`Mr.Mine`)].join(`
`)}),(0,b.jsxs)(`figcaption`,{className:`placard`,children:[(0,b.jsx)(`b`,{children:`The Hand-Typed Ledger`}),` `,(0,b.jsx)(`span`,{className:`sic`,children:`[sic] [sic] [sic]`}),(0,b.jsxs)(`span`,{children:[j.length,` Pokémon entered by hand: name, two types, a battle style and a tier. Bulbasaur, Venusaur and Mr. Mime were each lost in transcription.`]})]})]}),(0,b.jsxs)(`figure`,{className:`frame card tablet`,children:[(0,b.jsx)(`div`,{className:`tab-grid`,children:A.trim().split(`
`).slice(0,6).flatMap((e,t)=>e.trim().split(/\s+/).map((e,n)=>(0,b.jsx)(`span`,{className:`v${e.replace(`.`,``)}`,children:e===`1.0`?`·`:e===`0.0`?`0`:e===`2.0`?`2`:`½`},`${t}-${n}`)))}),(0,b.jsxs)(`figcaption`,{className:`placard`,children:[(0,b.jsx)(`b`,{children:`Tablet of Effectiveness`}),(0,b.jsx)(`span`,{children:`Every type matchup as an 18 × 18 grid of multipliers in a plain text file. Shown: the first six rows.`})]})]}),(0,b.jsxs)(`figure`,{className:`frame card todo`,children:[(0,b.jsxs)(`pre`,{children:[`// `,P]}),(0,b.jsxs)(`figcaption`,{className:`placard`,children:[(0,b.jsx)(`b`,{children:`The Unsolved Problem of 2019`}),(0,b.jsxs)(`span`,{children:[`One of `,O,` TODOs left in the code. How do you suggest a team when there's no team yet? `,(0,b.jsx)(`i`,{children:`Resolved in 2026: start from the ladder's strongest picks and explain each one.`})]})]})]})]}),(0,b.jsxs)(`section`,{className:`versus`,children:[(0,b.jsxs)(`h2`,{children:[`Then `,(0,b.jsx)(`span`,{children:`and`}),` now`]}),(0,b.jsxs)(`div`,{className:`versus-grid`,children:[(0,b.jsxs)(`div`,{className:`then`,children:[(0,b.jsx)(`h3`,{children:`2019`}),r.map(([e,t])=>(0,b.jsxs)(`div`,{className:`row`,children:[(0,b.jsx)(`span`,{children:e}),(0,b.jsx)(`b`,{children:t})]},e))]}),(0,b.jsxs)(`div`,{className:`now`,children:[(0,b.jsx)(`h3`,{children:`2026`}),i.map(([e,t])=>(0,b.jsxs)(`div`,{className:`row`,children:[(0,b.jsx)(`span`,{children:e}),(0,b.jsx)(`b`,{children:t})]},e))]})]}),(0,b.jsxs)(`p`,{className:`moral`,children:[`Same idea, one of the same authors, seven years apart. The 2019 version is still here, untouched, in `,(0,b.jsx)(`code`,{children:`museum/`}),`.`]})]}),(0,b.jsxs)(`footer`,{className:`museum-foot`,children:[(0,b.jsx)(`button`,{className:`gift`,onClick:t,children:`Exit through the gift shop →`}),(0,b.jsx)(`p`,{children:`Found the museum? There are three ways in: the Konami code, five taps on the ◆, or the small print at the bottom of the page.`})]})]})}export{F as default};