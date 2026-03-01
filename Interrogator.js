/**
 * Created by Ryan on 4/10/16.
 */

//This is the most basic unit of the tree this unit will be nested into each other and run parallel with each other.
var units = [{
    childUnit: [{question: "Please select an option to go down path 1!", option: [
                {texty: 'Option 1', unit: {childUnit: [{question: "Question 1A", option: [{texty: 'Almost!'}]},
                                                       {question: "Question 1B", option: [{texty: 'AHH YEAH!'}]},
                                                       {question: "Question 1C", option: [{texty: 'ALL DAY BABY!!'}]}]}},
                {texty: 'Option 2', unit: {childUnit: [{question: "Question 2"}]}},
                {texty: 'Option 3'},
                {texty: 'Option 4'}]},
                {question: "Which do you prefer?", option:[{texty: "Tomfoolery"},
                    {texty: "Horseplay"},
                    {texty: "Shenanigans"},
                    {texty: "Antics"},
                    {texty: "Buffonery"},
                    {texty: "Monkey Business"},
                    {texty: "Mischief"}
            ]}],
    finalMessage: "Go On Get Outta' Here!",
    name: 'First Unit'
}, {name: 'Second Unit'}];

var homeDiv = function(units, targetDiv){
    //Builds a new interrogation list item
    function showInterrogations(name,index){
        var interrogationsDiv = $("<li id='intTag'>" +
            "<span id='name'>"+name+"</span>"+
            "<span id='take'>Take</span>"+
            "<span id='edit'>Edit</span>"+
            "</li>").data('index',index);

        return interrogationsDiv;
    }

    //The interrogation list
    var interrogationsList = $("<ul id='interrogationsList'></ul>");

    //The main home screen
    var homeScreen = $("<div id='home'>"+
        "<h1>Let the Questions Begin!</h1>"+
        "</div>");

    //Create a list item for each of the units that belongs to this user, and add it to the Interrogations List
    for (var i = 0, length = units.length; i < length; i++){
        var interrogation = new showInterrogations(units[i].name,i);
        interrogationsList.append(interrogation);
    }

    targetDiv.html(homeScreen.append(interrogationsList).append("<button>Create New Tree</button>"));

    homeScreen.on('click','#take',function(){
        console.log('Taking unit: '+ units[$(this).parent().data('index')].name);
        beginInterrogation(units[$(this).parent().data('index')], targetDiv);
    });

    homeScreen.on('click','#edit',function(){
        console.log('Editing Unit: ' + units[$(this).parent().data('index')].name);
        planInterrogation(units[$(this).parent().data('index')], targetDiv);
    });

    $('button').on('click',function(){
        console.log('Creating a New Tree');
        var size = units.length;
        units[size] = {name: "" };
        $(this).parent().remove();
        planInterrogation(units[size], targetDiv);
    });
};

var beginInterrogation = function(unit, targetDiv){

    var stack = [];

    var ask = function (unit, divs, stack) {
        //Add all but the first unit to the stack
        var numUnits = unit.childUnit.length;
        if(numUnits > 0){
            for (var i=numUnits-1; i > 0;i--){
                stack.push(unit.childUnit[i]);
            }

            console.log('Number of stacked units are: '+stack.length);
        }

        //Assign the first unit to the currentUnit variable
        var currentUnit = unit.childUnit[0];

        //Populate and display the question
        divs.question.text(currentUnit.question);

        //List all of the options, and assign an index to the 'val' property
        var optionList = $("<ul></ul>");
        $.each(currentUnit.option, function (index, option) {
            var listItem = $('<li class="option">' + option.texty + '</li>').data('val', index);
            optionList.append(listItem);
        });

        //Display the list by binding it to the options div
        divs.options.html(optionList);

        //Take action based on the answer to the question.
        $('li').on('click', function () {
            var nextUnit = currentUnit.option[$(this).data('val')].unit;
            if (nextUnit) {
                console.log('List Element Clicked '+nextUnit.childUnit[0].question);
                ask(nextUnit, divs, stack);
            }
            else if(stack.length > 0){
                var back = stack.pop();
                console.log('Back to unit '+ back.question);
                ask({childUnit: [back]},divs,stack);
            }
            else{
                console.log('Questionaire Complete!');
                divs.unit.remove();
                divs.finalMessage.show();

            }
        });
    };

    targetDiv.append("<div class='unit'><div class='question'></div><div class='options'></div></div>");
    targetDiv.append("<div class='finalMessage'></div>");

    var divs = {
        anchor: targetDiv,
        unit: $('.unit'),
        question: $('.question'),
        options: $('.options'),
        finalMessage: $('.finalMessage')
    };

    divs.finalMessage.text(unit.finalMessage).hide();

    ask(unit, divs, stack);

};

//TODO Correct plan Interrogation to allow navigate backwards.
var planInterrogation = function(rootUnit, targetDiv){

    //Returns a new instance of the question input, and the frame to group the options to the question
    function GetQuestion(questionsNumber){
        var question = $("<div id='questionContainer'>" +
            "<input id='questionInput' type='text' placeholder='Enter a question'>"+
            "<button id='addOption'>Add Option</button>"+
            "</div><hr>").data('id',questionsNumber).data('numOp',0);

        return question;
    }

    //Returns a new instance of the option input
    function GetOption(optionsNumber){
        var option = $("<div id='optionContainer'>" +
            "<span id='descriptionIcon'>"+
                "<span id='expandIcon'><i class='fa fa-plus-square-o'></i></span>"+
                "<span id='shrinkIcon' hidden><i class='fa fa-minus-square-o'></i></span>"+
            "</span>"+
            "<input id='optionInput' type='text' placeholder='Enter an option'>" +
            "<span id='addUnitIcon' hidden><i class='fa fa-angle-right' style='font-size: 30px; margin-left: 5px;' aria-hidden='true'></i></span>"+
            "<textArea id='optionUserDescriptionInput' hidden type='text' placeholder='Describe the details of this option to the person taking the questionaire.'></textArea>"+
            "<textArea id='optionTechDescriptionInput' hidden type='text' placeholder='Describe the details of this option to the person interpreting the answers to the questionaire.'></textArea>"+
            "</div>").data('id', optionsNumber);

        return option;
    }

    //Returns a new instance of the the name input div
    function getName(){
        var nameInput = $("<div id='nameInputContainer'>Tree Name: " +
            "<input id='nameInput' type='text' placeholder='Please Name This Tree!'>" +
            "</div>");

        return nameInput;
    }

    //Called when the expand or shrink buttons are clicked and toggles it and the description box
    function toggleDescription(clickedItem){
        clickedItem.children().toggle();
        clickedItem.siblings('#optionUserDescriptionInput').toggle();
        clickedItem.siblings('#optionTechDescriptionInput').toggle();
    }

    var baseForm = $("<form id='unitForm'>" +
        "<button id ='home'><i class='fa fa-home' aria-hidden='true'></i></button><br>"+
        "<button id ='addQuestion'>Add Question</button>"+
        "<button id ='submit'>Submit</button>"+
        "</form>").data('numQ',0);

    var addQuestion = $(baseForm).find('#addQuestion');

    //If there are already childUnits in this Unit create a form for each question and option,
    //populate these forms with the existing information.
    if(rootUnit.childUnit){
        for(var i = 0, childUnits = rootUnit.childUnit, length = childUnits.length; i < length; i++ ){
            var q = new GetQuestion(i);
            var optionButton = q.find('#addOption');

            //Fill the input box with the existing value
            q.find('#questionInput').val(childUnits[i].question);

            addQuestion.before(q);

            //check if the child unit has options
            if(childUnits[i].option){
                //if so for every option create an input and populate it
                for(var j = 0, options = childUnits[i].option, opLength = options.length; j < opLength; j++ ){
                    var op = new GetOption(j);
                    op.find('#optionInput').val(options[j].texty);
                    optionButton.before(op);
                }
                $(q).data('numOp',j);
            }
            else{
                //if no option create a blank option input
                var op = new GetOption(0);
                optionButton.before(op);
            }
        }
        baseForm.data('numQ',i);//assign the number of questions to the baseForm
    }
    else{
        // if there is not a child unit create an empty form, this form will be used to create a child unit on submit.
        var q = new GetQuestion(0);
        var op = new GetOption(0);
        $(q).find('#addOption').before(op);
        addQuestion.before(q);
        baseForm.data('numQ', i);
    }

    //If there is a name attribute on this unit provide a means for editing it.
    //This field only exists on the top level unit, and should be added on create new
    var nameInput;
    if(rootUnit.name){
        nameInput = getName();
        nameInput.find('#nameInput').val(rootUnit.name);
        baseForm.find('#home').after(nameInput);
    }
    else if(rootUnit.name === ""){
        nameInput = getName();
        baseForm.find('#home').after(nameInput);
    }

    targetDiv.html(baseForm);

    baseForm.on('click','#descriptionIcon',function(){
        event.stopPropagation();
        toggleDescription($(this));
    });

    baseForm.on('click','#addUnitIcon',function(){
        var opDiv = $(this).parent();
        var opIndex = $(opDiv).data('id');
        var qIndex = $(opDiv).parent().data('id');
        console.log('Add unit to - Question Number: '+qIndex+'  Option Index: '+opIndex);
        console.log(rootUnit.childUnit[qIndex].option[opIndex].texty);
        planInterrogation(rootUnit.childUnit[qIndex].option[opIndex].unit,targetDiv);
    });

    baseForm.on('click','#addOption',function(){
        event.preventDefault();
        var questionDiv = $(this).parent();
        var instanceNumber = $(questionDiv).data('numOp');
        var nextOption = new GetOption(instanceNumber);
        $(questionDiv).data('numOp',instanceNumber+1);
        $(this).before(nextOption);
    });

    baseForm.on('click','#addQuestion', function(){
        event.preventDefault();
        var instanceNumber = $(baseForm.data('numQ'));
        baseForm.data('numQ',instanceNumber);
        var q = new GetQuestion(instanceNumber);
        var op = new GetOption(instanceNumber);
        q.find('#addOption').before(op);
        $(this).before(q);
    });

    //TODO on submit make sure existing data is not lost
    $('#submit').on('click',function(){
        event.preventDefault();

        //TODO handle a submit when it is an edit of an existing unit
        //TODO handle saving the name on the first unit
        //if(rootUnit.childUnit){
        //    rootUnit.remove(childUnit);
        //}

        //Get all of the option handles in this form
        var questionContainers = baseForm.children('#questionContainer');

        //Build the childUnit to append to this unit.
        var childUnit = [];//Empty unit to start filling data
        console.log('This form has '+$(baseForm).data('numQ')+' questions');
        $.each(questionContainers, function(qIndex, question){
            //Get the text out of the question div and save it
            var questionText = $(question).find('#questionInput').val();
            var optionContainers = $(question).children('#optionContainer');
            var options = [];
            $.each(optionContainers, function(opIndex, option){
                options.push({texty: $(option).find('#optionInput').val(),
                    userDescription: $(option).find('#optionUserDescriptionInput').val(),
                    techDescription: $(option).find('#optionTechDescriptionInput').val()
                });
                $(option).find('#addUnitIcon').show();
            });
            childUnit.push({question: questionText, option: options});
            console.log('Question ' + qIndex +' has '+$(question).data('numOp')+' options');
        });

        //If there is a name associated with this unit save the updated value
        var name = baseForm.find('#nameInput').val();
        if(name){
            rootUnit.name = name;
        }

        rootUnit.childUnit = childUnit;
    });

    $('#home').on('click', function(){
        event.preventDefault();
        homeDiv(units,targetDiv);
    });
};

jQuery(document).ready(function () {
   homeDiv(units,$('body'));
});